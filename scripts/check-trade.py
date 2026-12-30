"""Offline verifier for the reviewed eight-country WDI history. No writes on validation."""
import hashlib, json, sys
from pathlib import Path
from decimal import Decimal
root=Path(__file__).resolve().parents[1]
folder=root/'data/trade-20261230'
countries=dict(zip('CN US JP DE SG KR VN IN'.split(),'CHN USA JPN DEU SGP KOR VNM IND'.split()))

def sha(b): return hashlib.sha256(b).hexdigest()
def require(test):
    if not test: raise ValueError('Trade evidence mismatch')
def read(name): return json.loads((folder/name).read_bytes(),parse_float=Decimal)
def build():
    manifest=read('manifest.json')
    require(sha((folder/'manifest.json').read_bytes())=='0d4cc9589ad715f8069802e35d1bbe0dd31be1511b3f0cd6fec11527d1e40062')
    for name,digest in manifest['files'].items(): require(sha((folder/name).read_bytes())==digest['sha256'])
    years=[str(y) for y in range(manifest['start'],manifest['end']+1)]
    previous=json.loads((root/'data/trade-20261229/snapshot.json').read_bytes())['observations']
    old={(r['countryIso3'],r['indicatorId'],r['period']):Decimal(r['value']) for r in previous}
    snapshot=dict(observations=[],sources=[],indicators=[])
    for kind,flow,cn in [('EXP','Exports','出口'),('IMP','Imports','进口')]:
        code=f'NE.{kind}.GNFS.CD'
        rows=[]
        files=manifest['files']
        group={iso:files[kind+iso+'.json'] for iso in countries.values()}
        batch=sha(json.dumps(group,sort_keys=True).encode())
        retrieved=max(f['utc'] for f in group.values())[:19]+'Z'
        for c,iso in countries.items():
            require(group[iso]['url']==f'https://api.worldbank.org/v2/country/{iso}/indicator/{code}?source=2&format=json&per_page=100')
            head,items=read(kind+iso+'.json')
            require(head['pages']==head['page']==1 and head['sourceid']=='2' and head['total']==len(items) and head['lastupdated']==manifest['updated'])
            for r in items:
                require(r['country']['id']==c and r['countryiso3code']==iso and r['indicator']['id']==code)
                if r['date'] in years: rows.append(r)
        meta=read(kind+'-meta.json')[1][0]
        require(meta['id']==code and meta['source']['id']=='2' and meta['name']==flow+' of goods and services (current US$)')
        require(len(rows)==len(years)*len(countries))
        source=json.loads((root/'data/sources.json').read_text())[0]
        require(source['id']=='world-bank-wdi' and source['admission']=='approved' and source['licenseId']=='CC-BY-4.0')
        source.update(id='world-bank-wdi'+('' if kind=='EXP' else '-imports'),datasetUrl='https://data.worldbank.org/indicator/'+code,licenseCheckedAt=manifest['checked'],evidenceRefs=['docs/TASK-13.md','data/trade-20261230/manifest.json'])
        i=json.loads((root/'data/indicators.json').read_text())[0]
        i.update(id=flow.lower()+'-goods-services-current-usd',sourceId=source['id'],providerIndicatorId=code,countryMapping=countries,allowedYears=years,
          name=dict(en=meta['name'],zh='货物与服务'+cn+'额（当年美元）'),
          definition=dict(en=flow+' of goods and services in current US dollars. This measures value, not cargo volume.',zh='按当年美元计价的货物与服务'+cn+'额，不代表实物货运量。'),
          coverage=dict(en='National accounts, goods and services',zh='国民账户口径，含货物与服务'))
        snapshot['sources'].append(source)
        snapshot['indicators'].append(i)
        seen=set()
        for r in rows:
            c=r['country']['id']; y=r['date']; value=r['value']
            require(countries[c]==r['countryiso3code'] and y in years and (c,y) not in seen and r['indicator']['id']==code)
            require(type(value) in (Decimal,int) and value>=0 and r['obs_status']=='' and not r['unit'])
            key=(countries[c],i['id'],y)
            if key in old: require(old.pop(key)==value)
            seen.add((c,y))
            snapshot['observations'].append(dict(recordId=c,countryIso3=countries[c],sourceId=source['id'],indicatorId=i['id'],period=y,value=format(Decimal(value),'f'),status='observed',unit='USD',currency='USD',priceBasis='current',scale=1,batchId='wdi-'+batch,retrievedAt=retrieved,checkedAt=manifest['checked'],upstreamDatasetUpdatedAt=head['lastupdated'],sourcePublishedAt=None,sourceRevisedAt=None,providerObservationStatus=''))
    require(not old)
    return json.dumps(snapshot,ensure_ascii=False,indent=2)+'\n'
if __name__=='__main__':
    content=build().encode()
    if sys.argv[1:]==['--print']: sys.stdout.buffer.write(content)
    else:
        require(content==(folder/'snapshot.json').read_bytes())
        print('Trade snapshot verified from pinned raw evidence: records:',len(json.loads(content)['observations']),' SHA256',sha(content))
