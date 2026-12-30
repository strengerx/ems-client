import test from "node:test";
import assert from "node:assert/strict";
import { auditTime, boundary, date, detailedTime, duration, elapsed, exact, exportDate,
    localInput, monthInfo, relative, scheduleTime, tableTime, time, toUTC } from "../src/utils/dateTime.ts";

const stamp="2026-12-31T18:32:03.000Z";

test("organization midnight, expiry round trip and UTC audit",()=>{
    assert.equal(date(stamp),"01 Jan 2027");
    assert.equal(time(stamp),"00:02");
    assert.equal(detailedTime(stamp),"00:02:03");
    assert.equal(tableTime(stamp),"01 Jan, 00:02");
    assert.equal(exact(stamp),"01 Jan 2027, 00:02:03 Asia/Kolkata");
    assert.equal(exportDate(stamp),"2027-01-01");
    assert.equal(auditTime("2027-01-01T00:02:03+05:30"),stamp);
    assert.equal(boundary("2026-12-31",1),"2026-12-31T18:30:00.000Z");
    assert.equal(toUTC(localInput(stamp)),"2026-12-31T18:32:00.000Z");
    assert.equal(monthInfo("2024-02").count,29);
    assert.equal(scheduleTime(1440),"00:00");
});

test("durations measure elapsed milliseconds, not wall clock changes",()=>{
    assert.equal(duration(26640000),"7h 24m");
    assert.equal(duration(1250),"1.25s");
    assert.equal(relative(stamp,Date.parse(stamp)+120000),"2m ago");
    assert.equal(duration(elapsed("2026-03-08T01:30:00-05:00","2026-03-08T03:30:00-04:00")),"1h 0m");
    assert.equal(toUTC("2026-03-08T02:30","America/New_York"),undefined);
});

test("reject invalid and ambiguous values",()=>{
    for(const input of [undefined,null,"","garbage","2026-02-30","2026-01-01T10:00:00",NaN]){
        for(const fn of [exact,date,time,tableTime,relative,auditTime]) assert.equal(fn(input),"—");
    }
    assert.equal(duration(-1),"—");
    assert.equal(boundary("2026-02-30"),undefined);
});
