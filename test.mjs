// node --test test.mjs  |  使用 Node.js 18+ 内置测试框架。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("index.html",import.meta.url),"utf8");
const source = html.split('<script id="model">')[1].split('</script>')[0];
const model = runInNewContext(source+'\nmodel');
test("示例结论与变动方向", () => {
  const base = model(50,2.5,2.5,100);
  assert.equal(base.rate,93.75);
  assert.equal(base.gap,-1500);
  assert.equal(base.min,65);
  assert.equal(base.max,100);
  assert.equal(model(50,0,0,100).min,undefined);
  assert.equal(model(50,2,12,110).rate,115);
  assert.equal(model(50,2,12,120).max,0);
  assert.equal(model(50,2,10,110).gap,0);
});
test("每个整点预算配比与目标区间相符", () => {
  for (const goal of [100,110,120,130]) {
    for (let a=0; a<=12; a+=.25) for (let b=0; b<=12; b+=.25){
      const m=model(50,a,b,goal);
      for(let x=0;x<=100;x++){
        const amount=x*240,rest=24000-amount;
        const actual=amount*.9+rest*.6+24*x*a+12*(100-x)*b;
        assert.equal(m.min<=x&&x<=m.max,actual>=240*goal);
        assert.ok(Math.abs(m.valueAt(x)-actual/240)<1e-8);
      }
    }
  }
});
test("零预算和单渠道",()=>{
  for(const x of [0,1,33,99,100]) {
    const m=model(x,1,8,100);
    assert.equal(m.A.spend+m.B.spend,24000);
    assert.equal(m.rate,100);
    assert.equal(m.A.users,24*x);
    assert.equal(m.B.users,12*(100-x));
  }
});
