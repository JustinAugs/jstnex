"""Offline verifier for the reviewed eight-country WDI preview. No writes on validation."""
import hashlib, json, sys
from pathlib import Path
from decimal import Decimal
root=Path(__file__).resolve().parents[1]
folder=root/'data/trade-20261229'
countries=dict(zip('CN US JP DE SG KR VN IN'.split(),'CHN USA JPN DEU SGP KOR VNM IND'.split()))
years=['2022','2023','2024']
def sha(b): return hashlib.sha256(b).hexdigest()
def require(test):
    if not test: raise ValueError('Trade evidence mismatch')
def read(name): return json.loads((folder/name).read_bytes(),parse_float=Decimal)
def build():
    manifest=read('manifest.json')
    require(sha((folder/'manifest.json').read_bytes())=='4dcb075db8f9ce5094776467bbb21273824e6563d626268e312b4f03296edb5c')
    for name,digest in manifest['files'].items(): require(sha((folder/name).read_bytes())==digest)
    snapshot=dict(observations=[],sources=[],indicators=[])
    for kind,flow,cn in [('EXP','Exports','出口'),('IMP','Imports','进口')]:
        code=f'NE.{kind}.GNFS.CD'
        head,rows=read(kind+'.json')
        meta=read(kind+'-meta.json')[1][0]
        require(meta['id']==code and meta['source']['id']=='2' and meta['name']==flow+' of goods and services (current US$)')
        require(head['pages']==head['page']==1 and head['sourceid']=='2' and head['total']==len(rows)==24 and head['lastupdated']=='2026-12-16')
        source=json.loads((root/'data/sources.json').read_text())[0]
        require(source['id']=='world-bank-wdi' and source['admission']=='approved' and source['licenseId']=='CC-BY-4.0')
        source.update(id='world-bank-wdi'+('' if kind=='EXP' else '-imports'),datasetUrl='https://data.worldbank.org/indicator/'+code,licenseCheckedAt='2026-12-29',evidenceRefs=['docs/TASK-12.04.md','data/trade-20261229/manifest.json'])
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
            seen.add((c,y))
            snapshot['observations'].append(dict(recordId=c,countryIso3=countries[c],sourceId=source['id'],indicatorId=i['id'],period=y,value=format(Decimal(value),'f'),status='observed',unit='USD',currency='USD',priceBasis='current',scale=1,batchId='wdi-'+manifest['files'][kind+'.json'],retrievedAt=manifest['retrieved'][kind],checkedAt='2026-12-29',upstreamDatasetUpdatedAt=head['lastupdated'],sourcePublishedAt=None,sourceRevisedAt=None,providerObservationStatus=''))
    return json.dumps(snapshot,ensure_ascii=False,indent=2)+'\n'
if __name__=='__main__':
    content=build().encode()
    if sys.argv[1:]==['--print']: sys.stdout.buffer.write(content)
    else:
        require(content==(folder/'snapshot.json').read_bytes())
        print('Trade snapshot verified from pinned raw evidence: 48/48. SHA256',sha(content))
