/**
 * Lesson content for the demonstration catalogue.
 *
 * JavaScript Programming is authored end to end so one course can be walked from the first
 * lesson to the final assignment (§12 of the brief). Other courses carry a representative
 * sample; a lesson with no authored content renders an honest "being written" state rather
 * than placeholder text.
 */

import type { Lesson } from '@/types/learning'

const mdnJs: Lesson['resources'][number] = {
  id: 'r-mdn',
  label: 'MDN JavaScript reference',
  kind: 'link',
  meta: 'External link',
  url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
}

export const seedLessons: Lesson[] = [
  {
    id: 'i-js-1',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-1',
    title: 'Values, types and coercion',
    minutes: 18,
    summary: 'What JavaScript stores, and what it does when you mix one kind with another.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Every value in JavaScript has a type. Seven of them are primitive — string, number, boolean, null, undefined, symbol and bigint — and everything else is an object, including arrays and functions. Knowing which you are holding explains most of the surprises beginners run into.',
      },
      { kind: 'heading', text: 'Checking what you have' },
      {
        kind: 'code',
        language: 'javascript',
        code: `typeof 'Neema'      // 'string'
typeof 42           // 'number'
typeof true         // 'boolean'
typeof undefined    // 'undefined'
typeof { a: 1 }     // 'object'
typeof [1, 2, 3]    // 'object'  — arrays are objects
typeof null         // 'object'  — a bug from 1995, kept for compatibility`,
        caption: 'typeof null is the one answer you simply have to memorise.',
      },
      { kind: 'heading', text: 'Coercion' },
      {
        kind: 'paragraph',
        text: 'When you combine values of different types, JavaScript converts one of them rather than refusing. This is coercion, and it is the source of the examples people post to laugh at the language.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `'5' + 3     // '53'   — + with a string concatenates
'5' - 3     // 2      — - has no string meaning, so both become numbers
[] + {}     // '[object Object]'
1 == '1'    // true   — == coerces before comparing
1 === '1'   // false  — === compares type as well as value`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Use === unless you have a reason not to.',
        text: 'Triple equals compares without coercion, so it does what you expect. The one common exception is value == null, which is true for both null and undefined, and is occasionally what you want.',
      },
      { kind: 'heading', text: 'Truthiness' },
      {
        kind: 'paragraph',
        text: 'In a condition, every value is treated as true or false. Six values are falsy: false, 0, empty string, null, undefined and NaN. Everything else — including an empty array and an empty object — is truthy.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `if ([]) console.log('runs')        // an empty array is truthy
if ('') console.log('does not run')  // an empty string is falsy

// This is why checking length is safer than checking the array itself:
const results = []
if (results.length === 0) console.log('no results')`,
      },
    ],
    resources: [
      {
        id: 'r-js-1',
        label: 'Type and coercion reference card',
        kind: 'pdf',
        meta: 'PDF · 180 KB',
        url: '#',
      },
      mdnJs,
    ],
  },
  {
    id: 'i-js-2',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-1',
    title: 'Functions and scope',
    minutes: 22,
    summary: 'Declaring behaviour, and where the names inside it can be seen.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A function packages behaviour so you can run it more than once, from more than one place. In JavaScript functions are values: you can store one in a variable, pass it to another function, and return one.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `// Declaration — hoisted, so it can be called before this line
function totalMarks(scores) {
  return scores.reduce((sum, score) => sum + score, 0)
}

// Expression assigned to a const — not hoisted
const average = (scores) => totalMarks(scores) / scores.length

average([72, 65, 80])  // 72.333…`,
      },
      { kind: 'heading', text: 'Scope' },
      {
        kind: 'paragraph',
        text: 'A name declared with let or const is visible inside the block it was declared in, and inside anything nested within that block. A name declared with var ignores blocks and belongs to the whole function, which is why it causes confusion in loops.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `function demonstrate() {
  if (true) {
    let blockScoped = 'only in here'
    var functionScoped = 'anywhere in demonstrate'
  }

  console.log(functionScoped)  // works
  console.log(blockScoped)     // ReferenceError
}`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'const by default, let when you must reassign, var never.',
        text: 'const does not make a value immutable — you can still push to a const array. It means the name cannot be pointed at something else, which is the part that matters for readability.',
      },
      { kind: 'heading', text: 'Closures' },
      {
        kind: 'paragraph',
        text: 'A function remembers the scope it was created in, even after that scope has finished running. That is a closure, and it is how a counter can keep its count private.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `function makeCounter() {
  let count = 0
  return () => {
    count += 1
    return count
  }
}

const next = makeCounter()
next()  // 1
next()  // 2
// count is unreachable from outside — only next() can touch it`,
      },
    ],
    resources: [mdnJs],
  },
  {
    id: 'i-js-4',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-2',
    title: 'Arrays and iteration',
    minutes: 24,
    summary: 'Turning one list into another without writing an index by hand.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Most real work with data is turning one list into another: filtering a list of students down to those who passed, mapping records to names, or reducing marks to a total. JavaScript gives you methods for each of these, and they read far better than a for loop with an index.',
      },
      {
        kind: 'definitions',
        items: [
          { term: 'map', description: 'Same length, each item transformed.' },
          { term: 'filter', description: 'Shorter or equal length, items kept or dropped.' },
          { term: 'reduce', description: 'One value out, built up across the list.' },
          { term: 'find', description: 'The first matching item, or undefined.' },
          { term: 'some / every', description: 'A boolean: any match, or all match.' },
        ],
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `const students = [
  { name: 'Neema', mark: 72 },
  { name: 'Juma', mark: 48 },
  { name: 'Grace', mark: 65 },
]

const passed = students.filter((student) => student.mark >= 50)
const names = passed.map((student) => student.name)
const total = students.reduce((sum, student) => sum + student.mark, 0)

names             // ['Neema', 'Grace']
total / students.length  // 61.666…`,
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'map and filter return a new array.',
        text: 'They do not change the original. If nothing seems to happen, check whether you forgot to use the result. sort and reverse are the exceptions — they change the array in place, which is a frequent source of bugs.',
      },
      { kind: 'heading', text: 'Chaining' },
      {
        kind: 'paragraph',
        text: 'Because each method returns an array, they chain. Read the chain top to bottom as a description of the transformation.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `const topNames = students
  .filter((student) => student.mark >= 50)
  .sort((a, b) => b.mark - a.mark)   // careful: sort mutates
  .map((student) => student.name)

// Sort a copy instead, so the original list is untouched:
const sorted = [...students].sort((a, b) => b.mark - a.mark)`,
      },
    ],
    resources: [
      {
        id: 'r-js-4',
        label: 'Array methods cheat sheet',
        kind: 'pdf',
        meta: 'PDF · 210 KB',
        url: '#',
      },
      {
        id: 'r-js-4b',
        label: 'Module 2 worked examples',
        kind: 'repo',
        meta: 'GitHub repository',
        url: '#',
      },
    ],
  },
  {
    id: 'i-js-5',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-2',
    title: 'Objects and destructuring',
    minutes: 20,
    summary: 'Describing a thing with named fields, and pulling those fields back out.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'An object groups related values under names. Where an array is a list of similar things, an object is one thing with several properties.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `const student = {
  name: 'Neema Kileo',
  registration: '220213452891',
  programme: 'Computer Engineering',
  year: 2,
}

student.name          // dot notation, when you know the key
student['programme']  // bracket notation, when the key is in a variable`,
      },
      { kind: 'heading', text: 'Destructuring' },
      {
        kind: 'paragraph',
        text: 'Destructuring pulls properties out into their own names in one line. It is used constantly in modern JavaScript, especially for function parameters.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `const { name, year } = student
// name === 'Neema Kileo', year === 2

// Rename while destructuring, and give a default:
const { programme: course, level = 1 } = student

// Most useful in parameters:
function describe({ name, year }) {
  return \`\${name}, year \${year}\`
}`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Spread copies one level deep.',
        text: 'The spread syntax makes a shallow copy. Nested objects inside it are still shared with the original, so changing one changes both. For nested data, copy each level you intend to change.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `const updated = { ...student, year: 3 }   // new object, year replaced

const a = { nested: { count: 1 } }
const b = { ...a }
b.nested.count = 99
a.nested.count   // 99 — same nested object`,
      },
    ],
    resources: [mdnJs],
  },
  {
    id: 'i-js-7',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-3',
    title: 'The event loop',
    minutes: 16,
    summary: 'How one thread does several things without stopping to wait.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'JavaScript runs your code on a single thread. It cannot do two things at the same time. What it can do is start work that something else handles — a network request, a timer, a file read — and carry on, picking the result up later.',
      },
      {
        kind: 'paragraph',
        text: 'The event loop is the mechanism. Your code runs until it finishes. Then the loop takes the first waiting callback from the queue and runs that. Then the next. Nothing interrupts anything.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `console.log('first')

setTimeout(() => console.log('third'), 0)

Promise.resolve().then(() => console.log('second'))

console.log('first and a half')

// first
// first and a half
// second   — promises jump the queue (microtask)
// third    — timers wait their turn (macrotask)`,
        caption:
          'A timer of 0ms does not run immediately. It runs after the current work finishes.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Blocking the thread freezes the page.',
        text: 'A long loop stops everything: no clicks register, no animation runs, nothing repaints. If you find yourself processing thousands of records in one pass, break the work up or move it to a worker.',
      },
    ],
    resources: [
      {
        id: 'r-js-7',
        label: 'Event loop diagram',
        kind: 'image',
        meta: 'PNG · 95 KB',
        url: '#',
      },
    ],
  },
  {
    id: 'i-js-8',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-3',
    title: 'Promises',
    minutes: 26,
    summary: 'An object standing in for a value that is not ready yet.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A promise is an object representing a value that does not exist yet. It is how JavaScript describes work that finishes later — a network request, a file read, a timer — without blocking everything else.',
      },
      { kind: 'heading', text: 'The three states' },
      {
        kind: 'paragraph',
        text: 'Every promise is in exactly one of three states. It starts pending, and then settles once — either fulfilled with a value, or rejected with a reason. Once it settles it never changes again, which is what makes promises safe to pass around.',
      },
      {
        kind: 'definitions',
        items: [
          { term: 'Pending', description: 'The work has started and has not finished.' },
          { term: 'Fulfilled', description: 'The work succeeded and produced a value.' },
          { term: 'Rejected', description: 'The work failed and produced a reason.' },
        ],
      },
      { kind: 'heading', text: 'Chaining' },
      {
        kind: 'paragraph',
        text: 'then returns a new promise, so handlers chain. Each step receives what the previous one returned.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `// A promise represents a value that is not ready yet.
const response = fetch('/api/v1/courses')

response
  .then((res) => res.json())
  .then((body) => console.log(body.data))
  .catch((error) => console.error('Request failed', error))`,
        caption: 'fetch returns a promise; json() returns another.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Catch at the end, not the middle.',
        text: 'A single catch at the end of a chain handles a rejection from any step before it. Putting one in the middle swallows the error and lets the chain continue with undefined.',
      },
      { kind: 'heading', text: 'Waiting for several at once' },
      {
        kind: 'paragraph',
        text: 'When requests do not depend on each other, start them together. Promise.all waits for all of them and rejects if any one fails; Promise.allSettled waits for all and reports each outcome separately.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `const [courses, events] = await Promise.all([
  fetch('/api/v1/courses').then((res) => res.json()),
  fetch('/api/v1/events').then((res) => res.json()),
])

// Sequential would take as long as both added together:
// const courses = await fetchCourses()
// const events = await fetchEvents()`,
      },
    ],
    resources: [
      {
        id: 'r-js-8',
        label: 'Promise state diagram',
        kind: 'pdf',
        meta: 'PDF · 240 KB',
        url: '#',
      },
      {
        id: 'r-js-8b',
        label: 'Module 3 code samples',
        kind: 'zip',
        meta: 'ZIP · 18 KB',
        url: '#',
      },
      {
        id: 'r-js-8c',
        label: 'MDN: using promises',
        kind: 'link',
        meta: 'External link',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises',
      },
    ],
  },
  {
    id: 'i-js-9',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-3',
    title: 'async and await',
    minutes: 20,
    summary: 'The same promises, written so the happy path reads top to bottom.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'async and await are promises underneath. An async function always returns a promise, and await pauses inside that function until the promise it is given settles. Nothing else on the page is blocked while it waits.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `async function loadCourses() {
  try {
    const res = await fetch('/api/v1/courses')
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
    const body = await res.json()
    return body.data
  } catch (error) {
    console.error('Request failed', error)
    return []
  }
}`,
        caption: 'Equivalent to a then chain, with explicit status handling.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'fetch only rejects on a network failure.',
        text: 'A 404 or a 500 is a successful response with a failing status. If you do not check res.ok yourself, your catch block will never see it and you will try to read an error page as data.',
      },
      { kind: 'heading', text: 'Awaiting in a loop' },
      {
        kind: 'paragraph',
        text: 'await inside a loop runs one request at a time. That is right when each depends on the last, and wasteful when they do not.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `// Slow: each waits for the previous one
for (const id of ids) {
  results.push(await fetchCourse(id))
}

// Fast: all start together
const results = await Promise.all(ids.map((id) => fetchCourse(id)))`,
      },
    ],
    resources: [mdnJs],
  },
  {
    id: 'i-js-10',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-3',
    title: 'Fetching data from an API',
    minutes: 28,
    summary: 'Requesting real data, and handling the three things that can happen.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'Every request has three outcomes you must handle: it is still in flight, it succeeded, or it failed. Code that handles only the second produces an interface that looks broken on a slow connection — which is most connections, most of the time.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `async function loadAndRender() {
  showLoading()

  try {
    const res = await fetch('/api/v1/courses')
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`)

    const { data } = await res.json()
    if (data.length === 0) {
      showEmpty()        // a fourth case: succeeded, but nothing to show
      return
    }

    render(data)
  } catch (error) {
    showError(error, { retry: loadAndRender })
  }
}`,
      },
      { kind: 'heading', text: 'Sending data' },
      {
        kind: 'code',
        language: 'javascript',
        code: `const res = await fetch('/api/v1/courses/react-development/enrolments', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ startImmediately: true }),
})

if (res.status === 409) {
  // Already enrolled, or a prerequisite is unmet — show the message, not a crash
}`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Never trust the client.',
        text: 'Validation in the browser is for the person typing. The server must validate everything again, because anyone can send a request without your page. This platform documents every such rule in docs/api-contracts.md.',
      },
    ],
    resources: [
      {
        id: 'r-js-10',
        label: 'Starter project: course list',
        kind: 'zip',
        meta: 'ZIP · 24 KB',
        url: '#',
      },
    ],
  },
  {
    id: 'i-js-13',
    courseSlug: 'javascript-programming',
    moduleId: 'm-js-4',
    title: 'Handling forms and user input',
    minutes: 24,
    summary: 'Collecting what someone types, and telling them clearly when it is wrong.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A form is a conversation. The person tells you something, and you respond — ideally before they have finished, and never by throwing away what they typed.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `const form = document.querySelector('#registration')

form.addEventListener('submit', (event) => {
  event.preventDefault()          // stop the page reloading

  const data = new FormData(form)
  const values = Object.fromEntries(data)

  const errors = validate(values)
  if (Object.keys(errors).length > 0) {
    showErrors(errors)            // keep the values, mark the fields
    return
  }

  submit(values)
})`,
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Never clear the form on failure.',
        text: 'Retyping twelve fields because one was wrong is the fastest way to lose someone. Show the error against the field it belongs to, focus that field, and leave everything else alone.',
      },
      { kind: 'heading', text: 'Accessible errors' },
      {
        kind: 'paragraph',
        text: 'An error that is only red is invisible to anyone who cannot see colour, and silent to a screen reader. Mark the field invalid, point at the message, and put the message next to the field.',
      },
      {
        kind: 'code',
        language: 'javascript',
        code: `input.setAttribute('aria-invalid', 'true')
input.setAttribute('aria-describedby', 'email-error')

// <p id="email-error">Enter a valid email address.</p>`,
      },
    ],
    resources: [
      {
        id: 'r-js-13',
        label: 'Assignment brief: registration form',
        kind: 'doc',
        meta: 'DOCX · 64 KB',
        url: '#',
      },
    ],
  },

  // A sample from the HTML course, so a second course is not entirely empty.
  {
    id: 'i-html-2',
    courseSlug: 'html-css-fundamentals',
    moduleId: 'm-html-1',
    title: 'Semantic elements',
    minutes: 22,
    summary: 'Choosing elements that describe meaning rather than appearance.',
    blocks: [
      {
        kind: 'paragraph',
        text: 'A div says nothing. A nav says "this is navigation", and a screen reader can offer to skip it. Choosing the right element is the cheapest accessibility work you will ever do, because it costs nothing at all.',
      },
      {
        kind: 'code',
        language: 'html',
        code: `<!-- Says nothing -->
<div class="header">
  <div class="nav">…</div>
</div>

<!-- Says what it is -->
<header>
  <nav aria-label="Main">…</nav>
</header>
<main>
  <article>
    <h1>Course catalogue</h1>
  </article>
</main>`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'One h1 per page, and never skip a level.',
        text: 'Headings form an outline. Jumping from h2 to h4 because it looked right is how that outline breaks — and the outline is how many people navigate a long page.',
      },
    ],
    resources: [
      {
        id: 'r-html-2',
        label: 'Semantic elements reference',
        kind: 'pdf',
        meta: 'PDF · 150 KB',
        url: '#',
      },
    ],
  },
]
