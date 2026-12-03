import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyPublicRelease} from './public-verification.mjs';
const fresh={status:200,hash:'new'},old={status:200,hash:'old'},wrong={status:200,hash:'wrong'};
const run=async(values,options={})=>{
 const calls=[];
 await verifyPublicRelease({route:'/components',expectedHash:'new',previousHash:'old',maxWaitMs:200,retryMs:1,...options,read:async bust=>{calls.push(bust);return values.length>1?values.shift():values[0];}});
 return calls;
};
test('ordinary URLs pass immediately when current',async()=>assert.deepEqual(await run([fresh]),[false]));
test('known old edge payload requires fresh proof and ordinary URL convergence',async()=>assert.deepEqual(await run([old,fresh,old,fresh]),[false,true,false,false]));
test('wrong new payload fails immediately rather than hiding an origin mismatch',async()=>{
 await assert.rejects(run([wrong]),/Public payload differs/);
 await assert.rejects(run([old,wrong]),/Fresh public payload differs/);
 await assert.rejects(run([old,fresh,wrong]),/Public payload differs/);
});
test('stale edge content has a fixed deadline',async()=>assert.rejects(run([old,fresh,old],{maxWaitMs:20}),/did not converge/));
test('retired routes require normal URL 404 after fresh proof',async()=>assert.deepEqual(await run([old,{status:404},old,{status:404}],{retired:true}),[false,true,false,false]));
test('unknown old response on a new route cannot be accepted',async()=>assert.rejects(run([old],{previousHash:undefined}),/Public payload differs/));
