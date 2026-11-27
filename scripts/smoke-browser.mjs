import assert from 'node:assert/strict';

export async function runSmoke(page, baseUrl) {
  const errors = [];
  const onError = error => errors.push(error.message);
  const onDialog = async dialog => dialog.accept();
  const onResponse = response => { if (response.url().startsWith(baseUrl) && response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`); };
  page.on('pageerror',onError);
  page.on('dialog',onDialog);
  page.on('response',onResponse);
  const catalog = await (await fetch(new URL('data/catalog.json',baseUrl))).json();
  const packs = {};
  for (const entry of catalog.courses) packs[entry.id] = await (await fetch(new URL(entry.packUrl,baseUrl))).json();
  async function route(hash) {
    await page.goto(baseUrl+hash,{waitUntil:'networkidle0'});
    await page.waitForSelector('main[data-ready="true"]');
  }
  async function click(selector) { await page.click(selector); }
  async function question() {
    await page.waitForSelector('form[data-question-id]');
    const id = await page.$eval('form[data-question-id]',el => el.dataset.questionId);
    return Object.values(packs).flatMap(pack => pack.questions).find(q => q.id === id);
  }
  async function answer(q,correct=true,value) {
    if (q.type === 'number' || q.type === 'text') {
      const text = value ?? (correct ? q.type === 'number' ? String(q.expected) : q.accepted[0] : 'not-an-answer');
      await page.$eval('#answer',el => el.focus());
      await page.keyboard.down('Control'); await page.keyboard.press('A'); await page.keyboard.up('Control');
      await page.keyboard.type(text);
    } else {
      const ids = q.type === 'single' ? [correct ? q.correctOptionId : q.options.find(o => o.id !== q.correctOptionId).id] : correct ? q.correctOptionIds : q.options.map(o => o.id);
      for (const id of ids) await click(`input[value="${id}"]`);
    }
  }
  async function finishPractice(firstWrong=false,hostile=false) {
    let index=0;
    await question();
    while (await page.$('form[data-question-id]')) {
      const q=await question();
      if (q.images?.length) {
        const illustration = 'form .question-context img';
        await page.waitForSelector(illustration);
        assert.equal(await page.$eval(illustration,async img=>{ await img.decode(); return img.naturalWidth > 0; }),true);
      }
      await answer(q,!(firstWrong&&index===0),hostile&&index===0?'<img src=x onerror=alert(1)>':undefined);
      if (q.type === 'number' || q.type === 'text') await page.keyboard.press('Enter');
      else await click('form button[type="submit"]');
      await page.waitForSelector('.solution');
      assert.equal(await page.$eval('.solution h2',el => document.activeElement===el),true);
      if (hostile&&index===0) {
        assert.equal(await page.$eval('.learner-answer',el => el.textContent),'<img src=x onerror=alert(1)>');
        assert.equal(await page.$('.learner-answer img'),null);
      }
      assert.match(await page.$eval('.solution h2',el=>el.textContent),firstWrong&&index===0||hostile&&index===0?/Incorrect/:/Correct/);
      await click('#next-question');
      await page.waitForFunction(()=>document.querySelector('form[data-question-id]')||document.querySelector('#review-heading'));
      index++;
    }
    await page.waitForSelector('#review-heading');
  }
  try {
    await route('#/course/mathematics');
    if (await page.$('#finish-exam')) { await click('#finish-exam'); await page.waitForSelector('#review-heading'); }
    assert.equal(await page.$('#app select:not(#course, #level)'),null);
    await page.select('#level','higher');
    await page.waitForFunction(()=>document.querySelector('main')?.dataset.level === 'higher');
    await route('#/topic/mathematics/probability');
    const backToTopics = 'main a[href="#/course/mathematics"]';
    assert.match(await page.$eval(backToTopics,el=>el.textContent),/All course topics/);
    assert.equal(await page.$('.nav a[href^="#/coverage/"]'),null);
    await page.focus(backToTopics);
    await page.keyboard.press('Enter');
    await page.waitForSelector('.topic-grid');
    assert.equal(await page.$eval('#level',el=>el.value),'higher');
    await route('#/coverage/mathematics');
    await page.waitForSelector('.coverage-row');
    assert.deepEqual(await page.$$eval('#course option',options=>options.filter(option=>option.text.includes('Biology')).map(option=>option.text)),['Cambridge IGCSE Biology','IB Diploma Biology']);
    for (const [courseId,topicId] of [['biology','cells'],['ib-biology','b3-1-gas-exchange'],['mathematics','probability'],['spanish','grammar'],['english','accuracy']]) {
      const pack=packs[courseId];
      const topic=pack.topics.find(t=>t.id===topicId);
      assert.ok(topic,`${courseId}/${topicId} exists`);
      await route(`#/topic/${courseId}/${topic.id}`);
      assert.ok(await page.$('.lesson'));
      await click('#start-practice');
      await question();
      await finishPractice(courseId==='english',courseId==='english');
    }
    await route('#/topic/mathematics/revision-a-fractions');
    await click('#start-practice');
    const draftQuestion=await question();
    await answer(draftQuestion,true);
    const currentAnswer = () => page.$eval('form[data-question-id]',form=>new FormData(form).getAll('answer'));
    const draft = await currentAnswer();
    assert.ok(draft.length > 0);
    await page.reload({waitUntil:'networkidle0'});
    await page.waitForSelector('form[data-question-id]');
    assert.equal((await question()).id,draftQuestion.id);
    assert.deepEqual(await currentAnswer(),draft);
    await finishPractice();
    await route('#/topic/english/summary');
    await click('#start-practice');
    await finishPractice();
    await route('#/topic/spanish/reading');
    await click('#start-practice');
    await finishPractice();
    let mocks = 0;
    for (const [courseId,levels] of [['spanish',['standard']],['english',['standard']],['biology',['core','extended']],['ib-biology',['sl','hl']],['mathematics',['foundation','higher']]]) {
      for (const level of levels) {
        await route(`#/course/${courseId}`);
        await page.select('#level',level);
        await page.waitForFunction(value=>document.querySelector('main')?.dataset.level===value,{},level);
        await click('a[href="#/exams/'+courseId+'"]');
        await page.waitForSelector('.exam-intro');
        assert.equal(await page.$eval('main h1',el=>el.textContent),`${packs[courseId].course.title} · Practice mocks`);
        const count = packs[courseId].exams.find(e=>e.levelId===level).sections.reduce((n,s)=>n+s.count,0);
        assert.match(await page.$eval('.exam-intro',el=>el.textContent),new RegExp(`${count} questions`));
        if (courseId === 'mathematics' && level === 'higher') continue;
        await click('.start-exam');
        await question();
        assert.equal(await page.$('.solution'),null);
        await click('#finish-exam');
        await page.waitForSelector('#review-heading');
        assert.equal(await page.$$eval('.review-item',items=>items.length),count);
        assert.match(await page.$eval('#score',el=>el.textContent),new RegExp(`${count} unanswered`));
        mocks++;
      }
    }
    await click('.start-exam');
    const examQuestion=await question();
    await answer(examQuestion,true);
    const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('study-trainer:v2')).activeAttempt);
    await route('#/topic/mathematics/algebra');
    assert.ok(await page.$('#finish-exam'));
    assert.equal(await page.$('.lesson'),null);
    assert.equal(await page.$('.solution'),null);
    assert.equal(await page.$('#retry-question'),null);
    const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('study-trainer:v2')).activeAttempt);
    assert.deepEqual(after.questionIds,before.questionIds);
    assert.deepEqual(after.optionOrder,before.optionOrder);
    assert.equal(after.deadlineAt,before.deadlineAt);
    assert.deepEqual(after.answers,before.answers);
    await click('.exam-nav button:nth-child(2)');
    await question();
    await click('#finish-exam');
    await page.waitForSelector('#review-heading');
    assert.equal(await page.$$eval('.review-item',items=>items.length),20);
    assert.match(await page.$eval('#score',el=>el.textContent),/19 unanswered/);
    mocks++;
    await page.setViewport({width:390,height:844});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await route('#/topic/mathematics/geometry');
    assert.ok(await page.$('.lesson img'));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    for (const [courseId,topicId] of [['biology','enzymes'],['biology','circulation'],['biology','reproduction'],['biology','food-webs'],['biology','human-reproductive-anatomy'],['ib-biology','d2-1-cell-and-nuclear-division'],['mathematics','mensuration'],['mathematics','trigonometry'],['mathematics','circle-geometry'],['mathematics','higher-triangles'],['mathematics','cumulative-frequency']]) {
      if (topicId === 'mensuration') {
        await route('#/course/mathematics');
        await page.select('#level','higher');
        await page.waitForFunction(()=>document.querySelector('main')?.dataset.level==='higher');
      }
      await route(`#/topic/${courseId}/${topicId}`);
      await page.waitForSelector('.lesson img');
      for (const img of await page.$$('.lesson img:not(details:not([open]) img)')) {
        await img.scrollIntoView();
        assert.equal(await img.evaluate(async node=>{ await node.decode(); return node.naturalWidth > 0; }),true);
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      if (['higher-triangles','circulation','circle-geometry','human-reproductive-anatomy','cumulative-frequency'].includes(topicId)) {
        await click('#start-practice');
        const q = await question();
        if (topicId === 'higher-triangles') assert.ok(pack.questions.some(item => item.topicId === topicId && item.images?.length));
        if (['human-reproductive-anatomy','cumulative-frequency'].includes(topicId)) {
          assert.ok(q.type === 'single' || q.type === 'multi');
          const options = () => page.$$eval('form input[name="answer"]',inputs=>inputs.map(input=>input.value));
          const order = await options();
          await answer(q,false);
          await click('form button[type="submit"]');
          await page.waitForSelector('.solution');
          assert.match(await page.$eval('.solution h2',el=>el.textContent),/Incorrect/);
          await click('#retry-question');
          assert.equal((await question()).id,q.id);
          assert.deepEqual(await options(),order);
          assert.equal(await page.$('form input:checked'),null);
          await page.reload({waitUntil:'networkidle0'});
          assert.equal((await question()).id,q.id);
          assert.equal(await page.$('form input:checked'),null);
        }
        await finishPractice();
      }
    }
    assert.deepEqual(errors,[]);
    return {courses:catalog.courses.length,mocks,viewport:390,checks:'practice, retries, input types, solutions, focus, draft reload, exam gating, review, tiers, illustrated lessons and questions'};
  } finally { page.off('pageerror',onError); page.off('dialog',onDialog); page.off('response',onResponse); }
}

export async function runLessonFirstSmoke(page, baseUrl) {
  const errors = [];
  const onError = error => errors.push(error.message);
  const dialogs = [];
  const onDialog = dialog => { dialogs.push(dialog.message()); return dialog.accept(); };
  const requests = new Set();
  const onRequest = request => requests.add(request.url());
  page.on('pageerror',onError);
  page.on('dialog',onDialog);
  page.on('request',onRequest);
  const go = async (hash, selector) => {
    await page.goto(baseUrl+hash,{waitUntil:'domcontentloaded'});
    await page.waitForSelector(`main[data-ready="true"] ${selector}`);
  };
  const press = async (selector,key = 'Enter') => {
    await page.focus(selector);
    await page.keyboard.press(key);
  };
  const columns = () => page.$eval('.topic-grid',grid=>new Set([...grid.children].map(group=>Math.round(group.getBoundingClientRect().left))).size);
  const fits = () => page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth);
  const current = () => page.$eval('form[data-question-id]',form=>form.dataset.questionId);
  const draft = () => page.$eval('form[data-question-id]',form=>new FormData(form).getAll('answer'));
  const savedAttempt = () => page.evaluate(() => JSON.parse(localStorage.getItem('study-trainer:v2')).activeAttempt);
  const position = () => page.$eval('.question-position',p => p.textContent);
  const topic = 'probability';
  const form = 'form[data-question-id]';
  const fill = selector => page.$eval(selector,block => getComputedStyle(block).backgroundColor);
  const checkCard = async (selector,question) => {
    assert.equal(await page.$$eval('main h2',headings => headings.some(heading => heading.textContent === 'Task')),false,'No separate Task heading');
    assert.ok(await page.$eval(selector,(card,{context,images}) => {
      const source = card.querySelector('.question-context');
      const prompt = card.querySelector('.question-prompt');
      if (!prompt || !!source !== !!(context || images?.length)) return false;
      const highlight = getComputedStyle(prompt).backgroundColor;
      if (highlight === 'rgba(0, 0, 0, 0)' || highlight === getComputedStyle(card).backgroundColor) return false;
      return !source || ((source.compareDocumentPosition(prompt) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
        && (source.querySelector('blockquote')?.textContent || undefined) === context
        && source.querySelectorAll('figure').length === (images?.length ?? 0));
    },question),'Only real source material precedes the highlighted prompt inside the answer or review card');
  };
  const checkPrompt = async (card,expected) => {
    assert.ok(await page.$eval(card,(block,prompt) => block.innerText.includes(prompt),expected), 'Question card contains the actual question text');
  };
  try {
    const pack = await (await fetch(new URL('data/mathematics.json',baseUrl))).json();
    await page.setViewport({width:1280,height:900});
    await go('#/course/mathematics','.topic-grid');
    assert.ok(await page.$('.topic-group'), 'Catalogue shows course sections, not individual cards');
    assert.ok(await columns() > 1);
    assert.equal(await page.$('.topic-grid button'),null);
    assert.equal(await page.$('.nav a[href^="#/coverage/"]'),null);
    await page.select('#level','higher');
    await page.waitForSelector('main[data-level="higher"][data-ready="true"] .topic-grid');
    const topicLink = `.topic-grid a[href="#/topic/mathematics/${topic}"]`;
    await press(topicLink);
    await page.waitForSelector('.lesson h1');
    assert.equal(await page.$(form),null,'Opening a topic does not start practice');
    assert.ok(await page.$('#start-practice-end'));
    assert.equal(await page.$$eval('#practice-size option',options => options.map(o => o.value).join(',')),'10,20');
    assert.equal(await page.$eval('#practice-size',select => select.value),'10');
    assert.equal(await page.$eval('#practice-size',select => select.labels[0].textContent.trim().startsWith('Questions')),true);
    assert.ok(await page.$eval('#start-practice',button=>button.getBoundingClientRect().bottom <= innerHeight));
    await press('#start-practice');
    await page.waitForSelector(form);
    assert.equal(await position(),'Question 1 of 10');
    const id = await current();
    const q = pack.questions.find(question=>question.id === id);
    assert.equal(q.topicId,topic);
    await checkCard(form,q);
    if (q.type === 'number') assert.equal(await page.$eval('#answer-hint',hint => hint.textContent),q.formatHint);
    await checkPrompt(form,q.prompt);
    assert.match(await page.$eval('main h1',el=>el.textContent),/Probability/);
    const options = () => page.$$eval(`${form} input[name="answer"]`,inputs=>inputs.map(input=>input.value));
    const order = await options();
    async function enterAnswer(question,correct) {
      if (question.type === 'number' || question.type === 'text') {
        const value = question.type === 'number' ? String(correct ? question.expected : question.expected+10) : correct ? question.accepted[0] : 'different';
        await page.type('#answer',value);
      } else {
        const keys = question.type === 'single' ? [question.correctOptionId] : question.correctOptionIds;
        const choices = correct ? keys : [question.options.find(option => !keys.includes(option.id)).id];
        for (const value of choices) await press(`${form} input[value="${value}"]`,'Space');
      }
    }
    await enterAnswer(q,false);
    const saved = await draft();
    const original = await savedAttempt();
    await page.goto('about:blank');
    await go('','h1');
    assert.match(await page.url(),/#\/practice\//,'The bare site URL restores the saved practice');
    assert.equal((await savedAttempt()).id,original.id);
    assert.equal((await savedAttempt()).cursor,original.cursor);
    assert.deepEqual([...await options()],[...order]);
    assert.deepEqual([...await draft()],[...saved]);
    await press('.nav a[href="#/course/mathematics"]');
    await page.waitForSelector(topicLink);
    assert.doesNotMatch(await page.$eval('main',main => main.innerText),/Continue your saved practice/);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForSelector(topicLink);
    await page.select('#level','foundation');
    await page.waitForSelector('main[data-level="foundation"][data-ready="true"] .topic-grid');
    await press(topicLink);
    await page.waitForSelector('#start-practice');
    assert.equal(await page.$('#continue-practice'),null,'A draft at another level is not offered');
    await page.select('#level','higher');
    await page.waitForSelector('main[data-level="higher"][data-ready="true"] .topic-grid');
    await go(`#/topic/mathematics/${topic}`,'#continue-practice');
    assert.equal(await page.$(form),null,'A direct lesson link does not start the practice');
    assert.equal(await page.$eval('#continue-practice',button => button.textContent),'Continue practice');
    assert.equal(await page.$$eval('.lesson button',buttons => buttons.length),1);
    assert.equal(await page.$('.lesson select'),null);
    await press('#continue-practice');
    await page.waitForSelector(form);
    assert.equal(await current(),id);
    assert.deepEqual(await draft(),saved);
    await press(`${form} button[type="submit"]`);
    await page.waitForSelector('#retry-question');
    assert.match(await page.$eval('.solution h2',el=>el.textContent),/Incorrect/);
    assert.equal(await page.$eval('.solution h2',el=>el === document.activeElement),true);
    await checkCard('.solution',q);
    await checkPrompt('.solution',q.prompt);
    await page.goto('about:blank');
    await go('','.solution h2');
    assert.equal((await savedAttempt()).id,original.id);
    assert.match(await page.$eval('.solution h2',el=>el.textContent),/Incorrect/);
    await checkPrompt('.solution',q.prompt);
    const incorrectFill = await fill('.solution');
    await press('#retry-question');
    await page.waitForSelector(form);
    assert.equal(await current(),id);
    assert.deepEqual(await options(),order);
    await enterAnswer(q,true);
    await press(`${form} button[type="submit"]`);
    await page.waitForSelector('#retry-question');
    const firstSet = (await savedAttempt()).questionIds;
    assert.match(await page.$eval('.solution h2',el=>el.textContent),/Correct/);
    const correctFill = await fill('.solution');
    assert.notEqual(correctFill,incorrectFill,'Correct and incorrect answers have distinct feedback panels');
    for (let i=1;i<=10;i++) {
      assert.equal(await position(),`Question ${i} of 10`);
      const question = pack.questions.find(item => item.id === firstSet[i-1]);
      if (i > 1) {
        assert.equal(await current(),question.id);
        await enterAnswer(question,true);
        await press(`${form} button[type="submit"]`);
        await page.waitForSelector('#retry-question');
      }
      assert.deepEqual((await savedAttempt()).questionIds,firstSet);
      await press('#next-question');
      await page.waitForSelector(i === 10 ? '#review-heading' : form);
    }
    assert.equal(new Set(firstSet).size,10);
    assert.equal(await page.$$eval('.review-item',items => items.length),10);
    await page.goto('about:blank');
    await go('',topicLink);
    await page.waitForSelector('.last-session a[href^="#/review/"]');
    await press('.last-session a[href^="#/review/"]');
    await page.waitForSelector('#review-heading');

    await page.setViewport({width:390,height:844});
    assert.equal(await fits(),true);
    await press('main a[href="#/course/mathematics"]');
    await page.waitForSelector('.topic-group');
    assert.equal(await page.$eval('#level',el=>el.value),'higher');
    assert.equal(await columns(),1);
    assert.equal(await fits(),true);
    await press(topicLink);
    await page.waitForSelector('#start-practice-end');
    assert.equal(await fits(),true);
    await press('#practice-size-end','ArrowDown');
    assert.equal(await page.$eval('#practice-size',select => select.value),'20');
    await press('#start-practice-end');
    await page.waitForSelector(form);
    const nextId = await current();
    assert.equal(await position(),'Question 1 of 20');
    assert.equal(pack.questions.find(question=>question.id === nextId).topicId,topic);
    assert.equal(await fits(),true);
    const extended = await savedAttempt();
    assert.equal(new Set(extended.questionIds).size,20);
    assert.ok(extended.questionIds.every(id => !firstSet.includes(id)));
    for (let i=0;i<10;i++) {
      assert.equal(await current(),extended.questionIds[i]);
      await enterAnswer(pack.questions.find(item => item.id === extended.questionIds[i]),true);
      await press(`${form} button[type="submit"]`);
      await page.waitForSelector('#next-question');
      await press('#next-question');
      await page.waitForSelector(form);
    }
    await enterAnswer(pack.questions.find(item => item.id === extended.questionIds[10]),true);
    const extendedDraft = await draft();
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForSelector(form);
    assert.equal(await position(),'Question 11 of 20');
    assert.equal(await current(),extended.questionIds[10]);
    assert.deepEqual(await draft(),extendedDraft);
    assert.deepEqual((await savedAttempt()).optionOrder,extended.optionOrder);
    assert.deepEqual((await savedAttempt()).questionIds,extended.questionIds);
    for (let i=10;i<20;i++) {
      assert.equal(await position(),`Question ${i+1} of 20`);
      assert.equal(await current(),extended.questionIds[i]);
      if (i > 10) await enterAnswer(pack.questions.find(item => item.id === extended.questionIds[i]),true);
      await press(`${form} button[type="submit"]`);
      await page.waitForSelector('#next-question');
      await press('#next-question');
      await page.waitForSelector(i === 19 ? '#review-heading' : form);
    }
    assert.equal(await page.$$eval('.review-item',items => items.length),20);
    assert.match(await page.$eval('#score',score => score.textContent),/^20 \/ 20 correct/);
    await go('#/topic/mathematics/paper-style-practice','.lesson h1');
    assert.equal(await page.$('#start-practice, #start-practice-end'),null);
    await go('#/coverage/mathematics','.coverage-row');
    await press('.nav a[href="#/exams/mathematics"]');
    await page.waitForSelector('.start-exam');
    await page.select('#course','computer-science');
    await page.waitForFunction(() => location.hash === '#/exams/computer-science' && document.querySelector('.exam-intro h2')?.innerText.includes('Computer Systems'));
    assert.equal(await page.$eval('.nav [aria-current="page"]',link => link.innerText),'Mock exams');
    await page.select('#course','mathematics');
    await page.waitForFunction(() => location.hash === '#/exams/mathematics' && !!document.querySelector('main[data-ready="true"][data-level="foundation"] .exam-intro'));
    await page.select('#level','higher');
    await page.waitForFunction(() => location.hash === '#/exams/mathematics' && !!document.querySelector('main[data-ready="true"][data-level="higher"] .exam-intro'));
    await press('.start-exam');
    const endMock = '#finish-exam';
    await page.waitForSelector(endMock);
    assert.equal(await page.$eval(endMock,button => button.innerText),'End mock now');
    assert.ok(await page.$eval(endMock,button => button.getBoundingClientRect().bottom <= innerHeight));
    assert.ok(await page.$('#exam-clock'));
    assert.equal(await position(),'Question 1 of 20');
    const firstMockId = await current();
    await checkCard(form,pack.questions.find(item => item.id === firstMockId));
    await enterAnswer(pack.questions.find(item => item.id === firstMockId),true);
    await press('.exam-nav button:nth-child(2)');
    await page.waitForFunction(() => document.querySelector('.question-position')?.textContent === 'Question 2 of 20');
    const secondMockId = await current();
    await enterAnswer(pack.questions.find(item => item.id === secondMockId),false);
    assert.equal(await page.$('.lesson, .solution, #retry-question'),null);
    await page.goto(baseUrl+'#/topic/mathematics/algebra');
    await page.waitForFunction(()=>location.hash.startsWith('#/exam/') && !!document.querySelector('#finish-exam'));
    assert.equal(await page.$('.lesson, .solution, #retry-question'),null);
    await press(endMock);
    assert.match(dialogs.at(-1),/18 unanswered questions/);
    await page.waitForSelector('#review-heading');
    const rows = '.review-item>summary';
    const outcomes = await page.$$eval(rows,items => items.slice(0,3).map(item => item.innerText));
    assert.deepEqual([...outcomes],['Question 1 · Correct','Question 2 · Incorrect','Question 3 · Unanswered']);
    await checkCard('.review-item:nth-of-type(2)>.solution',pack.questions.find(item => item.id === secondMockId));
    await checkPrompt('.review-item:nth-of-type(2)>.solution',pack.questions.find(item => item.id === secondMockId).prompt);
    assert.equal(await page.$$eval(rows,items => new Set(items.slice(0,3).map(item => getComputedStyle(item).backgroundColor)).size),3);
    const spanishTopic = '#/topic/spanish/international-world';
    await go('#/topic/spanish/reading','#practice-size');
    assert.equal(await page.$eval('#practice-size',select => select.value),'10');
    await press('#start-practice');
    await page.waitForSelector(form);
    assert.equal(await position(),'Question 1 of 10');
    await go(spanishTopic,'#practice-size-end');
    await page.select('#practice-size-end','20');
    await press('#start-practice-end');
    await page.waitForSelector(form);
    assert.equal(await position(),'Question 1 of 20');
    const spanishSet = (await savedAttempt()).content.questions;
    const firstInPassage = spanishSet.findIndex(q => q.passageId);
    assert.ok(firstInPassage >= 0 && spanishSet[firstInPassage+1]?.passageId === spanishSet[firstInPassage].passageId);
    for (const q of spanishSet.slice(0,firstInPassage+1)) {
      await page.waitForSelector(`${form}[data-question-id="${q.id}"]`);
      await enterAnswer(q,true);
      if (q.passageId) await page.setViewport({width:390,height:640});
      await press(`${form} button[type="submit"]`);
      await page.waitForSelector('#next-question');
      if (q.passageId) {
        await checkPrompt('.solution',q.prompt);
        const feedback = await page.$eval('.solution',card => {
          const heading = card.querySelector('h2');
          const answer = card.querySelector('.learner-answer').getBoundingClientRect();
          const model = card.querySelector('.model-answer').getBoundingClientRect();
          return {focused:document.activeElement === heading,answerTop:answer.top,answerBottom:answer.bottom,modelTop:model.top,viewport:innerHeight};
        });
        assert.equal(feedback.focused,true);
        assert.ok(feedback.answerTop >= 0 && feedback.answerBottom <= feedback.viewport && feedback.modelTop < feedback.viewport,
          `Feedback should be visible below a long passage: ${JSON.stringify(feedback)}`);
        await page.setViewport({width:390,height:844});
        await press('#retry-question');
        await page.waitForSelector(`${form}[data-question-id="${q.id}"]`);
        assert.deepEqual([...await draft()],q.type === 'text' ? [''] : []);
        await enterAnswer(q,true);
        await press(`${form} button[type="submit"]`);
        await page.waitForSelector('#next-question');
      }
      await press('#next-question');
    }
    const spanishQuestion = spanishSet[firstInPassage+1];
    await page.waitForSelector(`${form}[data-question-id="${spanishQuestion.id}"]`);
    await checkPrompt(form,spanishQuestion.prompt);
    await checkCard(form,spanishQuestion);
    assert.equal(await page.$eval(`${form} .passage`,passage => passage.textContent),spanishSet[firstInPassage].context);
    assert.notEqual(await fill(`${form} .passage`),await fill(`${form} .question-prompt`),'The passage and prompt have different highlights');
    await enterAnswer(spanishQuestion,true);
    const spanishDraft = await savedAttempt();
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForSelector(`${form}[data-question-id="${spanishQuestion.id}"]`);
    const spanishResumed = await savedAttempt();
    assert.deepEqual([...spanishResumed.questionIds],[...spanishDraft.questionIds]);
    assert.equal(JSON.stringify(spanishResumed.optionOrder),JSON.stringify(spanishDraft.optionOrder));
    assert.equal(JSON.stringify(spanishResumed.answers),JSON.stringify(spanishDraft.answers));
    assert.equal(spanishResumed.cursor,firstInPassage+1);
    assert.equal(await page.$eval(`${form} .passage`,passage => passage.textContent),spanishQuestion.context);
    const passage = spanishSet[firstInPassage].passageId;
    const passageLength = spanishSet.filter(q => q.passageId === passage).length;
    for (const [index,q] of spanishSet.slice(firstInPassage+1,firstInPassage+passageLength).entries()) {
      await page.waitForSelector(`${form}[data-question-id="${q.id}"]`);
      assert.equal(await page.$eval(`${form} .passage`,text => text.textContent),spanishQuestion.context);
      if (index > 0) await enterAnswer(q,true);
      await press(`${form} button[type="submit"]`);
      await page.waitForSelector('#next-question');
      await checkPrompt('.solution',q.prompt);
      assert.equal(await page.$eval('.solution .passage',text => text.textContent),spanishQuestion.context);
      await press('#next-question');
    }
    assert.ok(await fits());
    await go('#/topic/spanish/speaking','.lesson details');
    assert.equal(await page.$('#start-practice'),null);
    await go('#/exams/spanish','.start-exam');
    await press('.start-exam');
    await page.waitForSelector(form);
    assert.equal(await position(),'Question 1 of 30');
    assert.equal(await page.$('.solution'),null);
    await press('#finish-exam');
    await page.waitForSelector('#review-heading');
    const biology = await (await fetch(new URL('data/biology.json',baseUrl))).json();
    await go('#/topic/biology/cells','#start-practice');
    assert.equal(await page.$('#practice-size, #practice-size-end'),null);
    await press('#start-practice');
    await page.waitForSelector(form);
    const level = await page.$eval('#level',select => select.value);
    const families = new Set(biology.questions.filter(q => q.topicId === 'cells' && q.levelIds.includes(level)).map(q => q.familyId));
    assert.equal(await position(),`Question 1 of ${Math.min(10,families.size)}`);
    const unfinished = await savedAttempt();
    await enterAnswer(biology.questions.find(item => item.id === unfinished.questionIds[0]),true);
    assert.ok((await draft()).length);
    await go('#/topic/biology/enzymes','#start-practice');
    const beforeRestart = dialogs.length;
    await press('#start-practice');
    await page.waitForSelector(form);
    const restarted = await savedAttempt();
    assert.notEqual(restarted.id,unfinished.id);
    assert.equal(restarted.topicId,'enzymes');
    assert.equal(Object.keys(restarted.answers).length,0);
    assert.equal(dialogs.length,beforeRestart,'A new practice replaces the draft without asking');
    const assets = [...new Set(pack.questions.filter(q => q.id.startsWith('math-bank-')).flatMap(q => q.images?.map(image => image.src) ?? []))];
    const decoded = await page.evaluate(async paths => Promise.all(paths.map(async path => {
      const image = new Image();
      image.src = new URL(path,document.baseURI).href;
      await image.decode();
      return image.naturalWidth;
    })),assets);
    assert.ok(decoded.every(width => width > 0));
    const external = [...requests].filter(url => !url.startsWith(baseUrl) && !url.startsWith('data:image/'));
    assert.deepEqual(external,[]);
    assert.deepEqual(errors,[]);
    return {catalogueWidths:[1280,390],lessonEntries:2,practiceLengths:[10,20],reviewed:[10,20],resumedAt:11,repeatFree:true,retry:true,mockLocked:true,spanish:{practiceLengths:[10,20],passageQuestions:passageLength,resumed:true,mockQuestions:30},illustrations:decoded.length};
  } finally { page.off('pageerror',onError); page.off('dialog',onDialog); page.off('request',onRequest); }
}

export async function runProgressSmoke(page,baseUrl) {
  const form = 'form[data-question-id]';
  const topic = 'probability';
  const topicLink = `.topic-grid a[href="#/topic/mathematics/${topic}"]`;
  const profile = '.nav a[href="#/profile"]';
  const maths = 'section[aria-labelledby="profile-mathematics"]';
  const biology = 'section[aria-labelledby="profile-biology"]';
  const status = () => page.$eval(topicLink,link => link.parentElement.querySelector('.practice-status').textContent);
  const go = async (hash,selector) => {
    await page.goto(baseUrl+hash,{waitUntil:'domcontentloaded'});
    await page.waitForSelector(selector);
  };
  const press = async (selector,key = 'Enter') => { await page.focus(selector); await page.keyboard.press(key); };
  const finish = async pack => {
    const questions = new Map(pack.questions.map(q => [q.id,q]));
    while (await page.$(form)) {
      const q = questions.get(await page.$eval(form,el => el.dataset.questionId));
      if (q.type === 'number' || q.type === 'text') await page.type('#answer',q.type === 'number' ? String(q.expected) : q.accepted[0]);
      else for (const id of q.type === 'single' ? [q.correctOptionId] : q.correctOptionIds) await press(`input[value="${id}"]`,'Space');
      await press(`${form} button[type="submit"]`);
      await page.waitForSelector('#next-question');
      await press('#next-question');
      await page.waitForFunction(() => !!document.querySelector('form[data-question-id],#review-heading'));
    }
    await page.waitForSelector('#review-heading');
  };
  await page.setViewport({width:390,height:844});
  await go('#/course/mathematics',topicLink);
  await page.select('#level','higher');
  await page.waitForSelector('main[data-level="higher"]');
  assert.match(await status(),/Not started/);
  await press(topicLink);
  await page.waitForSelector('#start-practice');
  await press('#start-practice');
  await page.waitForSelector(form);
  await press('.nav a[href="#/course/mathematics"]');
  await page.waitForSelector(topicLink);
  assert.match(await status(),/In progress/);
  await press(topicLink);
  await page.waitForSelector('#continue-practice');
  await press('#continue-practice');
  await page.waitForSelector(form);
  await finish(await (await fetch(new URL('data/mathematics.json',baseUrl))).json());
  await press('.nav a[href="#/course/mathematics"]');
  await page.waitForSelector(topicLink);
  assert.match(await status(),/✓ Completed · 10 \/ 10/);
  await press(profile);
  await page.waitForSelector('.profile');
  assert.equal(await page.$eval('.profile h1',heading => heading.innerText),'Progress');
  assert.equal(await page.$('.profile button'),null);
  assert.equal(await page.$eval('.course-controls',controls => controls.getClientRects().length),0,'Profile has no subject or level selectors');
  await page.waitForSelector('.profile-history li');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForSelector('.profile-history li');
  assert.match(await page.$eval('.profile-history li',item => item.textContent),/Probability.*10 \/ 10/);
  assert.equal(await page.$eval('html',html => html.lang),'en');
  assert.doesNotMatch(await page.$eval('body',body => body.innerText),/\p{Script=Cyrillic}/u);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  await press('.nav a[href="#/course/mathematics"]');
  await page.waitForSelector(topicLink);
  assert.equal(await page.$eval('#level',level => level.value),'higher');
  assert.ok(await page.$eval('.course-controls',controls => controls.getClientRects().length));
  await go('#/topic/biology/cells','#start-practice');
  await press('#start-practice');
  await page.waitForSelector(form);
  await finish(await (await fetch(new URL('data/biology.json',baseUrl))).json());
  await go('#/exams/english','.start-exam');
  await press('.start-exam');
  await page.waitForSelector('#finish-exam');
  page.once('dialog',dialog => dialog.accept());
  await press('#finish-exam');
  await page.waitForSelector('#review-heading');
  await go('#/course/biology','.topic-grid');
  await press(profile);
  await page.waitForSelector(`${biology} .profile-history li`);
  const bioHistory = await page.$eval(`${biology} .profile-history li`,item => item.textContent);
  assert.match(await page.$eval(`${maths} .profile-history li`,item => item.textContent),/Probability/);
  const english = 'section[aria-labelledby="profile-english"]';
  assert.ok(await page.$(`${english} .profile-history li`));
  await press('main a[href="#/manage-progress"]');
  const resetForm = '.progress-reset';
  await page.waitForSelector(resetForm);
  assert.equal(await page.$$eval(`${resetForm} input:checked`,inputs => inputs.length),0);
  assert.equal(await page.$eval(`${resetForm} button`,button => button.disabled),true);
  await press(`${resetForm} input[value="mathematics"]`,'Space');
  await press(`${resetForm} input[value="english"]`,'Space');
  const reset = async accept => {
    const {promise,resolve,reject} = Promise.withResolvers();
    page.once('dialog',async dialog => {
      try {
        assert.match(dialog.message(),/Mathematics/);
        assert.match(dialog.message(),/First Language English/);
        await (accept ? dialog.accept() : dialog.dismiss());
        resolve();
      } catch (error) { reject(error); }
    });
    await press(`${resetForm} button`);
    await promise;
  };
  await reset(false);
  assert.equal(await page.$$eval(`${resetForm} input:checked`,inputs => inputs.length),2);
  await reset(true);
  await page.waitForSelector(`${resetForm} input[value="mathematics"]`,{hidden:true});
  await press('main a[href="#/profile"]');
  await page.waitForSelector(`${biology} .profile-history li`);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForSelector(`${biology} .profile-history li`);
  await page.waitForSelector(maths,{hidden:true});
  assert.equal(await page.$eval(`${biology} .profile-history li`,item => item.textContent),bioHistory);
  assert.equal(await page.$(english),null);
  assert.equal(await page.$eval('.nav a[href^="#/course/"]',link => link.hash),'#/course/biology');
  assert.doesNotMatch(await page.$eval('main',main => main.textContent),/Download saved|Saved attempt needs a fresh start/);
  return {status:true,history:true,resetIsolated:true,viewport:390};
}

export async function runNewCourseSmoke(page,baseUrl,oldBaseUrl) {
  const form = 'form[data-question-id]';
  const history = '.profile-history li strong';
  const profile = '.nav a[href="#/profile"]';
  const origin = new URL(baseUrl).origin+'/';
  const failures = [];
  const onDialog = dialog => dialog.accept();
  const onError = error => failures.push(error.message);
  const onResponse = response => {
    if (response.url().startsWith(origin) && response.status() >= 400) failures.push(response.url());
  };
  const onRequest = request => {
    const url = request.url();
    if (url.startsWith(origin) || url.startsWith('data:image/')) return request.continue();
    failures.push(`External request: ${url}`); return request.abort();
  };
  page.on('dialog',onDialog);
  page.on('pageerror',onError);
  page.on('response',onResponse);
  const press = async (selector,key = 'Enter') => { await page.focus(selector); await page.keyboard.press(key); };
  const go = async (base,hash,selector) => {
    await page.goto(base+hash,{waitUntil:'domcontentloaded'});
    await page.waitForSelector(`main[data-ready="true"] ${selector}`);
  };
  const draft = () => page.$eval(form,element => [element.dataset.questionId,...new FormData(element).getAll('answer')]);
  const completeMock = async () => {
    await press('#finish-exam');
    await page.waitForSelector('#review-heading');
  };
  try {
    await page.setRequestInterception(true);
    page.on('request',onRequest);
    if (oldBaseUrl) {
      await go(oldBaseUrl,'#/exams/mathematics','.start-exam');
      await press('.start-exam');
      await page.waitForSelector(form);
      await completeMock();
      await go(oldBaseUrl,'#/topic/mathematics/probability','#start-practice');
      await press('#start-practice');
      await page.waitForSelector(form);
      if (await page.$('#answer')) await page.type('#answer','0.5');
      else await press(`${form} input[name="answer"]`,'Space');
      const expected = await draft();
      assert.ok(expected.length > 1);
      await page.goto('about:blank');
      await go(baseUrl,'',form);
      assert.deepEqual(await draft(),expected);
    }
    for (const [course,sections,papers] of [
      ['geography',['Unit 1: Physical Geography','Unit 2: Human Geography'],['unit-1-paper','unit-2-paper']],
      ['computer-science',['Paper 1: Computer Systems','Paper 2: Algorithms, Programming and Logic'],['paper-1','paper-2']],
    ]) {
      await go(baseUrl,`#/course/${course}`,'.topic-group');
      assert.equal(await page.$$eval(`#course option[value="${course}"]`,options => options.length),1);
      const titles = await page.$$eval('.topic-group h2',heads => heads.map(head => head.innerText));
      assert.deepEqual([...titles],sections);
      for (const [index,paper] of papers.entries()) {
        await go(baseUrl,`#/exams/${course}`,'.exam-intro');
        assert.equal(await page.$$eval('.exam-intro',cards => cards.length),2);
        const card = `.exam-intro:nth-of-type(${index+1})`;
        const paperPath = `#/topic/${course}/${paper}`;
        await press(`${card} a[href="${paperPath}"]`);
        await page.waitForSelector('.lesson details .solution',{visible:false});
        const model = '.lesson details>summary';
        assert.equal(await page.$eval(model,summary => summary.parentElement.open),false);
        await press(model);
        assert.equal(await page.$eval(model,summary => summary.parentElement.open),true);
        await page.$$eval('.lesson img',images => Promise.all(images.map(image => image.decode())));
        await go(baseUrl,`#/exams/${course}`,'.exam-intro');
        await press(`${card} .start-exam`);
        await page.waitForSelector(form);
        assert.equal(await page.$eval('.question-position',element => element.innerText),'Question 1 of 20');
        await page.goto(baseUrl+paperPath);
        await page.waitForFunction(() => location.hash.startsWith('#/exam/') && !!document.querySelector('#finish-exam'));
        assert.equal(await page.$('.lesson,.solution'),null);
        await completeMock();
        assert.match(await page.$eval('#score',element => element.innerText),/^0 \/ 20 correct .*20 unanswered$/);
      }
    }
    await go(baseUrl,'#/course/geography','.topic-group');
    await press(profile);
    await page.waitForSelector(history);
    const geoProfile = 'section[aria-labelledby="profile-geography"]';
    const geography = await page.$$eval(`${geoProfile} ${history}`,entries => entries.map(entry => entry.textContent));
    assert.equal(geography.length,2);
    assert.ok(geography.some(title => /Unit 1/i.test(title)) && geography.some(title => /Unit 2/i.test(title)));
    await press('main a[href="#/manage-progress"]');
    await page.waitForSelector('.progress-reset');
    await press('.progress-reset input[value="geography"]','Space');
    await press('.progress-reset button');
    await page.waitForSelector('.progress-reset input[value="geography"]',{hidden:true});
    await press('main a[href="#/profile"]');
    await page.waitForSelector(history);
    await page.waitForSelector(geoProfile,{hidden:true});
    assert.equal(await page.$$eval(`section[aria-labelledby="profile-computer-science"] ${history}`,entries => entries.length),2);
    if (oldBaseUrl) assert.equal(await page.$$eval(`section[aria-labelledby="profile-mathematics"] ${history}`,entries => entries.length),1);
    assert.deepEqual(failures,[]);
    return {papers:4,mocks:4,geographyHistory:geography.length,preservedOlderRelease:!!oldBaseUrl};
  } finally {
    page.off('dialog',onDialog); page.off('pageerror',onError); page.off('response',onResponse);
    page.off('request',onRequest);
    await page.setRequestInterception(false);
  }
}

export async function runEnglishPaperOneSmoke(page,baseUrl) {
  const form = 'form[data-question-id]';
  const reading = '#/topic/english/inference';
  const guides = '.lesson details';
  await page.setViewport({width:390,height:844});
  const go = async (hash,selector) => {
    await page.goto(baseUrl+hash,{waitUntil:'domcontentloaded'});
    await page.waitForSelector(`main[data-ready="true"] ${selector}`);
  };
  const press = async (selector,key = 'Enter') => { await page.focus(selector); await page.keyboard.press(key); };
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('study-trainer:v2')));
  const draft = () => page.$eval(form,element => new FormData(element).getAll('answer'));
  const position = () => page.$eval('.question-position',el => el.textContent);
  const waitFor = q => page.waitForSelector(`${form}[data-question-id="${q.id}"]`);
  const answer = async q => {
    if (q.type === 'text') await page.type('#answer',q.accepted[0]);
    else for (const key of q.type === 'multi' ? q.correctOptionIds : [q.correctOptionId]) {
      await press(`${form} input[value="${key}"]`,'Space');
    }
  };
  const check = async () => {
    await press(`${form} button[type="submit"]`);
    await page.waitForSelector('#next-question');
    assert.match(await page.$eval('.solution h2',heading => heading.textContent),/Correct/);
  };
  await go('#/topic/english/close-reading','#practice-size');
  assert.equal(await page.$eval('#practice-size',select => select.value),'10');
  await press('#start-practice');
  await page.waitForSelector(form);
  assert.equal(await position(),'Question 1 of 10');
  await go(reading,'#practice-size-end');
  await page.select('#practice-size-end','20');
  assert.equal(await page.$eval('#practice-size',select => select.value),'20');
  await press('#start-practice-end');
  await page.waitForSelector(form);
  assert.equal(await position(),'Question 1 of 20');
  const {content:{questions}} = (await saved()).activeAttempt;
  const start = questions.findIndex(q => q.passageId);
  assert.ok(start >= 0);
  const length = questions.filter(q => q.passageId === questions[start].passageId).length;
  assert.equal(length,4);
  for (const [index,q] of questions.slice(0,start+length).entries()) {
    await waitFor(q);
    assert.equal(await page.$eval(`${form} .question-prompt`,p => p.textContent),q.prompt);
    if (index >= start) {
      assert.equal(await page.$eval(`${form} .passage`,p => p.textContent),questions[start].context);
      assert.equal(await page.$eval(`${form} .passage`,p => p.lang),'en');
    }
    await answer(q);
    if (index === start+1) {
      const before = (await saved()).activeAttempt;
      const beforeDraft = await draft();
      const options = () => page.$$eval(`${form} fieldset input`,inputs => inputs.map(input => input.value));
      const beforeOptions = await options();
      await page.reload({waitUntil:'domcontentloaded'});
      await waitFor(q);
      const after = (await saved()).activeAttempt;
      assert.equal(after.cursor,index);
      assert.deepEqual([...after.questionIds],[...before.questionIds]);
      assert.equal(JSON.stringify(after.optionOrder),JSON.stringify(before.optionOrder));
      assert.deepEqual([...await draft()],[...beforeDraft]);
      assert.deepEqual([...await options()],[...beforeOptions]);
      assert.equal(await page.$eval(`${form} .passage`,p => p.textContent),q.context);
    }
    await check();
    if (index === start) {
      await press('#retry-question');
      await waitFor(q);
      assert.deepEqual([...await draft()],q.type === 'text' ? [''] : []);
      await answer(q);
      await check();
    }
    if (index < start+length-1) await press('#next-question');
  }
  for (const id of ['comparison','directed-writing']) {
    await go(`#/topic/english/${id}`,'#start-practice');
    assert.equal(await page.$('#practice-size,#practice-size-end'),null);
  }
  const prior = (await saved()).courses;
  for (const [id,count] of [['paper-1-practice-a',3],['paper-1-practice-b',1]]) {
    const link = `.topic-group a[href="#/topic/english/${id}"]`;
    await go('#/course/english',link);
    await press(link);
    await page.waitForSelector(guides);
    const headings = [...await page.$$eval('.lesson section>h3',headings => headings.map(h => h.textContent))];
    assert.deepEqual(headings.filter(title => /^Question [1-4] /.test(title)).map(title => title[9]),['1','2','3','4']);
    assert.deepEqual(headings.filter(title => /^Text [ABC] /.test(title)).map(title => title[5]),['A','B','C']);
    assert.equal(await page.$$eval(`${guides}:not([open])`,details => details.length),count);
    assert.equal(await page.$('#start-practice'),null);
    for (let i=1; i<=count; i++) {
      const guide = `.lesson section:nth-of-type(${i}) details`;
      await press(`${guide} summary`);
      await page.waitForSelector(`${guide}[open] .solution`,{visible:true});
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(JSON.stringify((await saved()).courses),JSON.stringify(prior));
  }
  await go('#/exams/english','.start-exam');
  await press('.start-exam');
  await page.waitForSelector(form);
  assert.equal(await position(),'Question 1 of 24');
  const exam = (await saved()).activeAttempt;
  assert.equal(exam.deadlineAt-exam.startedAt,45*60000);
  assert.equal(await page.$('.solution'),null);
  page.once('dialog',dialog => dialog.accept());
  await press('#finish-exam');
  await page.waitForSelector('#review-heading');
  assert.match(await page.$eval('#score',score => score.textContent),/^0 \/ 24 correct .*24 unanswered$/);
  return {practice:[10,20],passageQuestions:length,restoredDraft:true,writtenPapers:2,mockQuestions:24,viewport:390};
}

export async function runSharedGridSmoke(page,baseUrl) {
  const routes = [
    ['#/course/spanish','.topic-grid'],
    ['#/topic/mathematics/number','.lesson'],
    ['#/topic/spanish/everyday-activities','.lesson'],
    ['#/topic/english/paper-1-practice-b','.lesson'],
    ['#/topic/geography/river-fieldwork','.lesson'],
    ['#/topic/computer-science/boolean-logic','.lesson'],
    ['#/topic/biology/cells','.lesson'],
    ['#/topic/ib-biology/a1-1-water','.lesson'],
    ['#/exams/mathematics','.exam-intro'],
    ['#/coverage/mathematics','.coverage-row'],
    ['#/profile','.profile'],
  ];
  const go = async (hash,selector) => {
    await page.goto('about:blank');
    await page.goto(baseUrl+hash,{waitUntil:'domcontentloaded'});
    await page.waitForSelector(selector);
  };
  const press = async (selector,key = 'Enter') => { await page.focus(selector); await page.keyboard.press(key); };
  const grid = async (surface = 'main > :first-child') => {
    const {edges,overflow} = await page.evaluate(selector => {
      const selectors = ['.header-row','.course-controls','main','footer',selector];
      const edges = selectors.flatMap(path => {
        const node = document.querySelector(path);
        if (!node || !node.getClientRects().length) return [];
        const {left,right} = node.getBoundingClientRect();
        return [{path,left,right}];
      });
      return {edges,overflow:document.documentElement.scrollWidth-innerWidth};
    },surface);
    for (const edge of edges.slice(1)) {
      assert.ok(Math.abs(edge.left-edges[0].left) < 1 && Math.abs(edge.right-edges[0].right) < 1,`${edge.path} [${edge.left}, ${edge.right}] does not match the header [${edges[0].left}, ${edges[0].right}]`);
    }
    assert.ok(overflow <= 0,`Page overflows horizontally by ${overflow}px`);
  };
  const widths = [1568,390,320];
  for (const width of widths) {
    await page.setViewport({width,height:850});
    for (const [hash,selector] of routes) {
      await go(hash,selector);
      await grid(selector === '.lesson' ? selector : undefined);
    }
    if (width === 1568) {
      await go('#/topic/mathematics/number','.lesson > p');
      const {panel,prose} = await page.$eval('.lesson > p',p => ({
        panel:p.parentElement.getBoundingClientRect().width,prose:p.getBoundingClientRect().width,
      }));
      assert.ok(panel >= 850 && panel <= 920,`The lesson panel is ${panel}px wide on desktop`);
      assert.ok(prose >= panel*.7 && prose <= panel*.85,`Prose uses ${Math.round(prose/panel*100)}% of the lesson panel`);
    } else {
      await go('#/topic/geography/river-fieldwork','.lesson table');
      const scroll = '.lesson .table-scroll';
      await page.waitForSelector(`${scroll} table th`);
      assert.ok(await page.$eval(scroll,area => area.scrollWidth > area.clientWidth));
      await press(scroll,'ArrowRight');
      await page.waitForFunction(() => document.querySelector('.lesson .table-scroll').scrollLeft > 0);
      await grid('.lesson');
    }
    const form = 'form[data-question-id]';
    await go('#/topic/spanish/everyday-activities','.lesson');
    await press(await page.$('#continue-practice') ? '#continue-practice' : '#start-practice');
    await page.waitForSelector(form);
    await grid();
    await go('#/exams/mathematics','.start-exam');
    await press('.start-exam');
    await page.waitForSelector('#finish-exam');
    await grid();
    page.once('dialog',dialog => dialog.accept());
    await press('#finish-exam');
    await page.waitForSelector('#review-heading');
    await grid();
    await go('#/profile','.profile');
    if (await page.$('main a[href="#/manage-progress"]')) {
      await go('#/manage-progress','.progress-reset');
      await grid();
    }
  }
  return {widths,samplePages:routes.length,tables:true};
}
