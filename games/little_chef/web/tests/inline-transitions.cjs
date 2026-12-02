const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const transitions = source.slice(
    source.indexOf('async function duringTransition('),
    source.indexOf('async function closeDay(')
);

async function checkDawn() {
    const overlay = {hidden: true};
    const lighting = {hidden: true};
    const audio = {
        paused: false,
        pause() { this.paused = true; },
        play() { this.paused = false; return Promise.resolve(); }
    };
    const birds = {paused: false, pause() { this.paused = true; }};
    let finish;
    const context = {
        paused: false,
        lastTime: 1,
        cancelDrag() {},
        playKitchenSound(name) {
            assert.equal(name, 'birds2');
            birds.paused = false;
            return birds;
        },
        document: {
            querySelectorAll(selector) {
                assert.equal(selector, 'audio:not(#backgroundMusic, #sound-button-click)');
                return [audio];
            }
        },
        setTimeout(callback, duration) {
            assert.equal(duration, 4800);
            finish = callback;
            return 1;
        },
        clearTimeout(timer) { assert.equal(timer, 1); },
        $: id => ({'#dawnTransition': overlay, '#dawnLighting': lighting}[id])
    };
    vm.createContext(context);
    vm.runInContext(transitions, context);
    const pending = vm.runInContext('duringTransition(showDawnTransition)', context);
    assert.equal(overlay.hidden, false);
    assert.equal(lighting.hidden, false);
    assert.equal(context.paused, true);
    assert.equal(audio.paused, true);
    assert.equal(birds.paused, false);

    assert.equal(overlay.onkeydown, undefined);
    finish();
    await pending;

    assert.equal(overlay.hidden, true);
    assert.equal(lighting.hidden, true);
    assert.equal(context.paused, false);
    assert.equal(context.lastTime, 0);
    assert.equal(audio.paused, false);
    assert.equal(birds.paused, true);
}

(async () => {
    await checkDawn();
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const kitchen = html.slice(html.indexOf('<section id="kitchen">'), html.indexOf('</section>', html.indexOf('<section id="kitchen">')));
    for (const id of ['customerEntrance', 'roundEndCard', 'dawnLighting', 'dawnTransition']) {
        assert(kitchen.includes(`id="${id}"`));
    }
    assert(!html.includes('id="skipEntrance"'));
    assert(!html.includes('id="dawnSkip"'));
    assert.equal((html.match(/id="backgroundMusic"/g)||[]).length, 1);
    assert.match(html, /<audio id="backgroundMusic"[^>]*\bloop\b/);
    console.log('PASS: inline transitions, automatic dawn completion, sound restoration and entrance controls.');
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
