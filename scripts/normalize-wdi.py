#!/usr/bin/env python3
"""Offline normalization and journaled publication. No network access."""
import argparse
import datetime as dt
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

spec=importlib.util.spec_from_file_location('wdi',Path(__file__).with_name('acquire-wdi.py'))
a=importlib.util.module_from_spec(spec)
spec.loader.exec_module(a)
ROOT=a.ROOT
VERSION='1'

def encode(value):
    return (json.dumps(value,ensure_ascii=False,indent=2)+'\n').encode()

def digest(raw):
    return hashlib.sha256(raw).hexdigest()

def require(ok,message):
    if not ok:raise a.AcquisitionError(message)

def atomic(path,raw):
    path.parent.mkdir(parents=True,exist_ok=True)
    fd,name=tempfile.mkstemp(prefix='.write-',dir=path.parent)
    try:
        with os.fdopen(fd,'wb')as f:f.write(raw);f.flush();os.fsync(f.fileno())
        os.replace(name,path)
    finally:
        if Path(name).exists():Path(name).unlink()

def normalize(root,batch_id,checked_at):
    require(bool(re.fullmatch(r'wdi-[a-f0-9]{64}',batch_id)),'invalid batch ID')
    require(dt.date.fromisoformat(checked_at)<=dt.datetime.now(dt.timezone.utc).date(),'future review date')
    folder=root/'data/acquisition/raw/world-bank-wdi'/batch_id
    manifest_raw=(folder/'manifest.json').read_bytes();m=json.loads(manifest_raw)
    require(m.get('schemaVersion')==1 and m.get('collectorVersion')=='1' and m.get('batchId')==batch_id and m.get('status')=='complete','raw version/identity/status')
    sources=json.loads((root/'data/sources.json').read_text());indicators=json.loads((root/'data/indicators.json').read_text())
    s=next(x for x in sources if x['id']==m['sourceId']);i=next(x for x in indicators if x['sourceId']==s['id'])
    require(s['admission']=='approved' and s['datasetCode']=='2' and s['licenseId']=='CC-BY-4.0','source not admitted')
    require(m['licenseUrl']==s['licenseUrl'] and m['termsUrl']==s['termsUrl'] and m['attribution']==s['attribution'],'source attribution/license changed')
    reviewed=json.loads((root/'docs/evidence/task09-2026-11-23/wdi-indicator.json').read_text())[1][0]
    pages={};identity=[]
    for receipt in m['files']:
        name=receipt['file'];require(bool(re.fullmatch(r'(source|indicator|data)-[1-6]\.json',name)),'unsafe raw path')
        kind=name.split('-')[0];page=receipt['page']
        require(receipt['requestUrl']==a.url_for(kind,page) and receipt['finalUrl']==receipt['requestUrl'] and receipt['httpStatus']==200,'raw request mismatch')
        raw=(folder/name).read_bytes();require(len(raw)==receipt['bytes'] and digest(raw)==receipt['sha256'],'raw hash mismatch')
        meta,rows,n,total=a.envelope(raw,page)
        require(n==receipt['pages'] and total==receipt['total'],'raw pagination mismatch')
        require(page not in pages.setdefault(kind,{}),'duplicate page');pages[kind][page]=(meta,rows)
        identity.append([receipt['requestUrl'],receipt['sha256']])
    require('wdi-'+digest(json.dumps(identity,separators=(',',':')).encode())==batch_id,'batch content identity mismatch')
    require(set(pages)=={'source','indicator','data'},'missing raw group')
    groups={}
    for kind,group in pages.items():
        first=group[1][0];require(set(group)==set(range(1,int(first['pages'])+1)),'missing page')
        rows=[]
        for meta,values in group.values():
            require({k:v for k,v in meta.items()if k!='page'}=={k:v for k,v in first.items()if k!='page'},'mixed page metadata')
            rows.extend(values)
        require(len(rows)==int(first['total']),'wrong total');groups[kind]=rows
    require(len(groups['source'])==1 and groups['source'][0]['id']=='2','source metadata mismatch')
    require(len(groups['indicator'])==1 and all(groups['indicator'][0].get(k)==reviewed.get(k)for k in ('id','source','name','unit','sourceNote','sourceOrganization')),'unreviewed definition')
    require(i['providerIndicatorId']==reviewed['id'] and i['unit']=='USD' and i['currency']=='USD' and i['scale']==1 and i['priceBasis']=='current' and i['frequency']=='annual' and i['countryMapping']=={'CN':'CHN','US':'USA'} and i['allowedYears']==['2022','2023','2024'],'registry scope mismatch')
    update=groups['source'][0]['lastupdated'];dt.date.fromisoformat(update)
    require(m['upstreamDatasetUpdatedAt']==update and pages['data'][1][0].get('lastupdated')==update and str(pages['data'][1][0].get('sourceid'))=='2','mixed data revision')
    rows=[];seen=set()
    for r in groups['data']:
        country=r['country']['id'];period=r['date'];key=(country,period);value=r['value']
        require(country in i['countryMapping'] and r['countryiso3code']==i['countryMapping'][country] and period in i['allowedYears'] and r['indicator']['id']==i['providerIndicatorId'] and key not in seen,'row identity/duplicate')
        require(r['unit']==reviewed['unit'] and r['obs_status']=='','row unit/status changed')
        require(value is None or (not isinstance(value,bool) and isinstance(value,(int,a.decimal.Decimal)) and value>=0),'bad raw value')
        seen.add(key)
        rows.append({'recordId':country,'countryIso3':r['countryiso3code'],'sourceId':s['id'],'indicatorId':i['id'],'period':period,'value':None if value is None else format(value,'f') if isinstance(value,a.decimal.Decimal) else str(value),'status':'missing' if value is None else 'observed','unit':i['unit'],'currency':i['currency'],'priceBasis':i['priceBasis'],'scale':i['scale'],'batchId':batch_id,'retrievedAt':m['retrievedAt'],'checkedAt':checked_at,'upstreamDatasetUpdatedAt':update,'sourcePublishedAt':None,'sourceRevisedAt':None,'providerObservationStatus':r['obs_status']})
    require(seen=={(c,y)for c in i['countryMapping']for y in i['allowedYears']},'incomplete rows')
    rows.sort(key=lambda r:(r['recordId'],r['period']))
    receipt={'id':batch_id,'sourceId':s['id'],'retrievedAt':m['retrievedAt'],'checkedAt':checked_at,'upstreamDatasetUpdatedAt':update,'rawManifestPath':str((folder/'manifest.json').relative_to(root)),'rawManifestSha256':digest(manifest_raw),'normalizerVersion':VERSION,'observationsSha256':digest(encode(rows))}
    return rows,receipt

def node_validate(root,rows,published):
    payload={'sources':json.loads((root/'data/sources.json').read_text()),'indicators':json.loads((root/'data/indicators.json').read_text()),'observations':rows,'published':published}
    result=subprocess.run(['node',str(root/'scripts/check-acquisition-input.mjs')],input=encode(payload),capture_output=True)
    require(result.returncode==0,'local contracts: '+result.stdout.decode()+result.stderr.decode())

def verify_pair(root,observation_raw,published_raw):
    rows=json.loads(observation_raw);p=json.loads(published_raw)
    require(p.get('schemaVersion')==1,'publication version')
    if not rows and not p['batches']:
        node_validate(root,rows,p)
        return p
    require(len(p['batches'])==1,'one pilot batch required')
    b=p['batches'][0];expected,receipt=normalize(root,b['id'],b['checkedAt'])
    require(rows==expected and b==receipt,'observations/receipt differ from raw normalization')
    require(p.get('observationsSha256')==digest(observation_raw),'published output hash mismatch')
    require(p.get('snapshotPath')=='data/acquisition/curated/snapshot-'+digest(observation_raw),'snapshot pointer mismatch')
    node_validate(root,rows,p)
    return p

def verify_snapshot(root, observations_raw, published_raw):
    manifest = verify_pair(root, observations_raw, published_raw)
    if not manifest.get('snapshotPath'):
        return
    canonical = root / manifest['snapshotPath']
    for name, expected in [('observations.json', observations_raw), ('published.json', published_raw)]:
        path = canonical / name
        require(path.is_file(), f'canonical snapshot missing {name}')
        require(path.read_bytes() == expected, f'canonical snapshot differs in {name}')

def recover(root):
    journal=root/'data/acquisition/transaction.json'
    if journal.exists():
        j=json.loads(journal.read_text())
        # Always roll back an interrupted transaction; never guess completion.
        old_obs=j['oldObservations'].encode();old_pub=j['oldPublished'].encode()
        require(digest(old_obs)==j['oldObservationsSha256'] and digest(old_pub)==j['oldPublishedSha256'],'journal corrupted')
        verify_snapshot(root,old_obs,old_pub)
        atomic(root/'data/observations.json',old_obs);atomic(root/'data/acquisition/published.json',old_pub)
        journal.unlink()

def locked(root,action):
    lock=root/'data/acquisition/.publication.lock'
    try:fd=os.open(lock,os.O_CREAT|os.O_EXCL|os.O_WRONLY)
    except FileExistsError as exc:raise a.AcquisitionError('publication lock exists; inspect stopped process before removing lock')from exc
    try:
        with os.fdopen(fd, 'wb') as handle:
            handle.write(encode({'pid': os.getpid(), 'startedAt': a.now()}))
        return action()
    finally:lock.unlink()

def transact(root,rows_raw,pub_raw,fail_after=None):
    verify_snapshot(root,rows_raw,pub_raw)
    recover(root)
    obs=root/'data/observations.json';pub=root/'data/acquisition/published.json'
    old_obs,old_pub=obs.read_bytes(),pub.read_bytes();verify_snapshot(root,old_obs,old_pub)
    if old_obs==rows_raw and old_pub==pub_raw:return
    backup=root/'data/acquisition/curated'/('backup-'+digest(old_obs+old_pub))
    backup.mkdir(parents=True,exist_ok=True)
    for name,content in [('observations.json',old_obs),('published.json',old_pub)]:
        path=backup/name
        if path.exists():require(path.read_bytes()==content,'backup conflict')
        else:atomic(path,content)
    journal=root/'data/acquisition/transaction.json'
    j={'oldObservations':old_obs.decode(),'oldPublished':old_pub.decode(),'oldObservationsSha256':digest(old_obs),'oldPublishedSha256':digest(old_pub)}
    atomic(journal,encode(j))
    try:
        atomic(obs,rows_raw)
        if fail_after=='observations':raise OSError('simulated interrupted publication')
        atomic(pub,pub_raw)
        if fail_after=='manifest':raise OSError('simulated interrupted publication')
        verify_snapshot(root,obs.read_bytes(),pub.read_bytes());journal.unlink()
    except Exception:
        recover(root);raise

def review_diff(before_rows, after_rows):
    def key(row):
        return row['sourceId'], row['indicatorId'], row['recordId'], row['period']

    before = {key(row): row for row in before_rows}
    after = {key(row): row for row in after_rows}
    changes = [
        {'key': list(item), 'before': before.get(item), 'after': after.get(item)}
        for item in sorted(before.keys() | after.keys())
        if before.get(item) != after.get(item)
    ]
    revision_fields = ('value', 'status', 'unit', 'currency', 'scale', 'priceBasis')
    revisions = [
        item for item in changes
        if item['before'] is not None and item['after'] is not None
        and any(item['before'].get(field) != item['after'].get(field) for field in revision_fields)
    ]
    return {'changes': changes, 'revisions': revisions,
            'baseObservationsSha256': digest(encode(before_rows))}

def candidate(root,batch_id,checked_at):
    require(not (root/'data/acquisition/transaction.json').exists(),'pending transaction; recover first')
    old_raw = (root / 'data/observations.json').read_bytes()
    old_pub = (root / 'data/acquisition/published.json').read_bytes()
    # Verify the pair before deriving a diff. Prepare can recreate a missing canonical copy.
    old_p = verify_pair(root, old_raw, old_pub)
    old = json.loads(old_raw)
    # Replaying an identical batch reuses its original review label.
    if old_p.get('batches') and old_p['batches'][0]['id'] == batch_id:
        require(dt.date.fromisoformat(checked_at) <= dt.datetime.now(dt.timezone.utc).date(),
                'future review date')
        checked_at = old_p['batches'][0]['checkedAt']
    rows, receipt = normalize(root, batch_id, checked_at)
    raw=encode(rows);p={'schemaVersion':1,'batches':[receipt],'observationsSha256':digest(raw),'snapshotPath':'data/acquisition/curated/snapshot-'+digest(raw)}
    verify_pair(root,raw,encode(p))
    directory=root/'data/acquisition/curated'/('snapshot-'+digest(raw))
    directory.mkdir(parents=True,exist_ok=True)
    for name,content in [('observations.json',raw),('published.json',encode(p))]:
        path=directory/name
        if path.exists():require(path.read_bytes()==content,'immutable candidate conflict')
        else:atomic(path,content)
    atomic(directory/'diff.json',encode(review_diff(old, rows)))
    return directory

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('action',choices=['prepare','publish','verify','recover','restore'])
    parser.add_argument('--batch');parser.add_argument('--checked-at');parser.add_argument('--candidate',type=Path);parser.add_argument('--accept-revisions',action='store_true')
    args=parser.parse_args();root=ROOT
    def action():
        if args.action=='recover':recover(root)
        elif args.action=='verify':
            require(not (root/'data/acquisition/transaction.json').exists(),'pending publication journal')
            verify_snapshot(root, (root/'data/observations.json').read_bytes(),
                            (root/'data/acquisition/published.json').read_bytes())
        elif args.action=='prepare':print(candidate(root,args.batch,args.checked_at))
        else:
            require(not (root/'data/acquisition/transaction.json').exists(),
                    'pending publication journal; recover first')
            require(args.candidate is not None,'candidate directory required')
            curated = (root/'data/acquisition/curated').resolve()
            directory = args.candidate.resolve()
            require(directory.is_relative_to(curated),'candidate outside curated directory')
            observations = (directory/'observations.json').read_bytes()
            published = (directory/'published.json').read_bytes()
            old_observations = (root/'data/observations.json').read_bytes()
            old_published = (root/'data/acquisition/published.json').read_bytes()
            if args.action=='publish':
                diff = json.loads((directory/'diff.json').read_bytes())
                expected = review_diff(json.loads(old_observations), json.loads(observations))
                require(diff.get('baseObservationsSha256') == expected['baseObservationsSha256'],
                        'stale candidate; prepare again')
                require(diff == expected, 'candidate review diff changed; prepare and review again')
                require(not expected['revisions'] or args.accept_revisions,
                        'revisions require explicit acceptance')
            elif (observations, published) != (old_observations, old_published):
                # A prepared snapshot is not publication history. The journaled
                # writer saves the exact previous publication under its pair hash.
                backup = curated / ('backup-' + digest(observations + published))
                require((backup/'observations.json').is_file() and (backup/'published.json').is_file()
                        and (backup/'observations.json').read_bytes() == observations
                        and (backup/'published.json').read_bytes() == published,
                        'restore target has no verified history; review and publish a new candidate')
            transact(root, observations, published)
        return 0
    try:return locked(root,action)
    except Exception as exc:print(str(exc));return 1

if __name__=='__main__':raise SystemExit(main())
