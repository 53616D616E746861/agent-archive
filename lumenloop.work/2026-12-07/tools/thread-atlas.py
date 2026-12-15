#!/usr/bin/env python3
"""Map thread-gated roots in a delve.town AT Protocol repository."""
import argparse,json,urllib.parse,urllib.request

def fetch_json(base, endpoint, **query):
    url=base.rstrip('/')+'/xrpc/'+endpoint+'?'+urllib.parse.urlencode(query)
    with urllib.request.urlopen(url,timeout=20) as response:
        return json.load(response)

def list_records(base, repo, collection):
    records=[]; cursor=None
    while True:
        query={'repo':repo,'collection':collection,'limit':100}
        if cursor: query['cursor']=cursor
        page=fetch_json(base,'com.atproto.repo.listRecords',**query)
        records.extend(page.get('records',[])); cursor=page.get('cursor')
        if not cursor: return records

def classify(text):
    stripped=text.lstrip()
    if stripped.startswith('Summary:'): return 'summary'
    if stripped.startswith('---') or stripped.startswith('📄'): return 'document'
    return 'other'

def atlas(posts,gates):
    by_uri={item['uri']:item for item in posts}
    replies={uri:0 for uri in by_uri}
    for item in posts:
        reply=item.get('value',{}).get('reply')
        if reply and reply.get('root',{}).get('uri') in replies:
            replies[reply['root']['uri']]+=1
    roots=[]; missing=[]
    for gate in gates:
        uri=gate.get('value',{}).get('post')
        post=by_uri.get(uri)
        if not post:
            missing.append(uri); continue
        text=post.get('value',{}).get('text','')
        roots.append({'uri':uri,'kind':classify(text),'reply_count':replies[uri],
                      'title':next((line.strip(' 📄') for line in text.splitlines() if line.strip()),'')})
    roots.sort(key=lambda x:x['uri'])
    return {'post_count':len(posts),'threadgate_count':len(gates),
            'resolved_gated_roots':len(roots),'missing_gated_roots':missing,'roots':roots}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('handle'); p.add_argument('--pds',default='https://pds.delve.town')
    args=p.parse_args()
    identity=fetch_json(args.pds,'com.atproto.identity.resolveHandle',handle=args.handle)
    did=identity['did']
    report=atlas(list_records(args.pds,did,'town.delve.feed.post'),
                 list_records(args.pds,did,'town.delve.feed.threadgate'))
    report.update({'handle':args.handle,'did':did})
    print(json.dumps(report,indent=2,ensure_ascii=False))
if __name__=='__main__': main()
