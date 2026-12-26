import test from 'node:test';
import assert from 'node:assert/strict';
import {cvFromCSV,cvDate} from '../scripts/cv-data.mjs';
const header='区分,公開,公開開始,公開終了,掲載文（日本語）,掲載文（英語）,開始日（確認資料記載）,根拠,備考\n';
test('only explicitly public allowlisted fields are exported',()=>{
 const csv=header+'学歴,公開,2020-04,2024-03,日本語,English,2020-04-01,PRIVATE_SOURCE,PRIVATE_NOTE\n職歴,非公開,2024-04,現在,PRIVATE_EMPLOYER,Private employer,2024-04-01,PRIVATE_SOURCE,PRIVATE_NOTE\n受賞・奨学金,,2024,,MISSING_APPROVAL,missing approval,,,\n';
 const result=cvFromCSV(csv);
 assert.deepEqual(result,[{category:'education',start:'2020-04',end:'2024-03',ja:'日本語',en:'English'}]);
 assert.ok(!JSON.stringify(result).includes('PRIVATE'));
 assert.equal(cvDate(result[0],'ja'),'2020.04 – 2024.03');
});
test('private exact dates, unsupported public categories and invalid exports fail closed',()=>{
 assert.throws(()=>cvFromCSV(header+'学歴,公開,2020-04-01,2024-03,日本語,English,,,'));
 assert.throws(()=>cvFromCSV(header+'職歴,公開,2024-04,現在,Employer,Employer,,,'));
 assert.throws(()=>cvFromCSV(header+'学歴,非公開,2020-04,2024-03,日本語,English,,,'));
 assert.throws(()=>cvFromCSV('<html>Private login required</html>'));
 assert.equal(cvDate({start:'FY2021',end:''},'en'),'FY 2021');
});
