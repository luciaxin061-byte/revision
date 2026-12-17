"use strict";

const lessons = [
  {
    title: "Meet the gestures",
    focus: "Observe and respond",
    goal: "Connect a spoken Chinese action word with a Peking Opera gesture.",
    activity: "Recall the Lunar New Year performance, preview the final task, then compare short gesture clips. Can you tell writing from drawing without props?",
    check: "Students hear an action and respond with a gesture or select the matching picture.",
    resource: "journey",
  },
  {
    title: "Say what you see",
    focus: "Describe a gesture",
    goal: "Use a short Chinese sentence to describe an action aloud.",
    activity: "Reveal one gesture at a time. Model a description, then let partners take turns naming actions and coaching each other. Keep picture and pinyin cards handy.",
    check: "Partners use a peer assessment sheet, give a cue or correction, and switch roles.",
    resource: "words",
  },
  {
    title: "Become a poster detective",
    focus: "Recognize characters",
    goal: "Find familiar Chinese action words and information on authentic cultural event posters.",
    activity: "Model how to scan a poster. In pairs, look for the event title, date, target words and visual clues, then share one discovery.",
    check: "Pairs complete a Poster Detective organizer and match a word from the poster to a gesture card.",
  },
  {
    title: "Talk about new scenes",
    focus: "Build a conversation",
    goal: "Ask and answer what someone is doing in a new scene.",
    activity: "Read and act out a story. In pairs, practice with a complete sentence frame, key words, or a picture alone. Swap roles after each round.",
    check: "Listen to partner conversations and ask students to explain how they remembered the word order.",
    resource: "conversation",
  },
  {
    title: "Build and revise a sentence",
    focus: "Write in Chinese",
    goal: "Write a clear Chinese sentence about someone’s activity.",
    activity: "Arrange color-coded word cards into sentences. Compare a teacher-generated AI image with the intended meaning and discuss whether the sentence or the image needs correcting.",
    check: "Review the person, 在, the action, and punctuation. Revise the sentence if needed.",
    resource: "daily",
  },
  {
    title: "Plan the final project",
    focus: "Draft and revise",
    goal: "Plan a short Chinese presentation that pairs a daily activity with an opera gesture.",
    activity: "Revisit a model and discuss the project criteria. Students draft a script for a video, a narrated storyboard, or a live mini-show.",
    check: "Partners or the teacher give quick feedback. Students revise their drafts before presenting.",
    resource: "daily",
  },
  {
    title: "Share the showcase",
    focus: "Present and reflect",
    goal: "Use Chinese and Peking Opera gestures to share the daily activities of a family member or someone else students choose.",
    activity: "Students share their projects at Our Chinese Opera Family Day and revisit the unit’s driving question together.",
    check: "Use the final project and presentation as summative evidence. Reflect on the completed Learning Journey board.",
    resource: "journey",
  },
];

const resources = {
  words: {
    title: "Chinese Word Cards",
    type: "Printable cards",
    description: "Chinese characters on one sheet and picture-and-pinyin supports on the other. Use them for matching, partner prompts and sentence building.",
    file: "chinese-word-cards",
    pages: ["Chinese character cards", "Illustrated cards with pinyin"],
    original: { extension: "docx", label: "Download editable Word cards" },
  },
  conversation: {
    title: "Let’s Talk",
    type: "Conversation slides",
    description: "Four practice slides. Move from fully written questions and answers to key words and a picture-only prompt.",
    file: "conversation",
    pages: ["Opening example with sentence frames", "New scene with sentence frames", "New scene with key words", "New scene with picture only"],
  },
  journey: {
    title: "Our Learning Journey",
    type: "Classroom board",
    description: "A three-column board for what we want to know, what we are learning and what we have learned.",
    file: "learning-journey",
    pages: ["Three-column Learning Journey board"],
  },
  daily: {
    title: "Daily Activities Word Cards",
    type: "Project slides",
    description: "Two slides pair familiar people and activity words with visuals for planning and rehearsing the final project.",
    file: "daily-activity-cards",
    pages: ["Family member vocabulary", "Daily activity vocabulary"],
    original: { extension: "pptx", label: "Download editable PowerPoint" },
  },
  demo: {
    title: "Teaching Demo",
    type: "Classroom video",
    description: "A short clip of two students speaking during classroom practice.",
    file: "teaching-demo.mp4",
  },
};

const panels = {
  lesson: { title: "Revised Lessons & Slides", object: "Main blackboard" },
  learner: { title: "Learner Analysis", object: "Small blackboard" },
  context: { title: "Context Analysis", object: "Chalk" },
  materials: { title: "Teaching Materials", object: "Potted plant" },
};

const dialog = document.querySelector("#classroom-panel");
const panelBody = document.querySelector("#panel-body");
const panelTitle = document.querySelector("#panel-title");
const panelObject = document.querySelector("#panel-object");
let lastTrigger;
let lessonView = "plan";
let selectedLesson = 0;
let selectedSlide = 0;
let activeResource = "";
let resourcePage = 0;

function openPanel(name, options = {}) {
  if (!dialog.open) {
    lastTrigger = document.activeElement;
  }
  activeResource = "";
  panelTitle.textContent = panels[name].title;
  panelObject.textContent = panels[name].object;
  panelBody.replaceChildren(document.querySelector("#" + name + "-template").content.cloneNode(true));

  if (name === "lesson") {
    if (options.view) lessonView = options.view;
    renderLessonView();
  }
  if (name === "materials") {
    renderMaterialCards();
    if (options.resource) openResource(options.resource, false);
  }
  if (!dialog.open) dialog.showModal();
  panelBody.scrollTop = 0;
  panelTitle.focus({ preventScroll: true });
}

function renderLessonView() {
  const section = document.querySelector("#lesson-view");
  dialog.querySelectorAll("[data-lesson-view]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lessonView === lessonView));
  });

  if (lessonView === "plan") {
    section.innerHTML = `
      <div class="days" role="group" aria-label="Choose a lesson">
        ${lessons.map((lesson, index) => `<button type="button" data-day="${index}" aria-pressed="${selectedLesson === index}">Day ${index + 1}</button>`).join("")}
      </div>
      <article class="lesson-card" id="day-card" aria-live="polite"></article>`;
    renderDay();
    return;
  }
  if (lessonView === "slides") {
    section.innerHTML = `
      <div class="slide-area" id="lesson-slide"></div>
      <div class="slide-extras">
        <button type="button" class="action" data-open="materials" data-resource="daily">Daily Activities slides</button>
        <button type="button" class="action" data-open="materials" data-resource="demo">Watch the teaching demo</button>
      </div>`;
    renderLessonSlide();
    return;
  }

  section.innerHTML = `
    <div class="note-grid redesign">
      <article class="note peach"><h3>A shared challenge from Day 1</h3><p>Show an example of the final project at the start. Revisit the driving question and track progress on the Learning Journey board throughout the unit.</p></article>
      <article class="note gold"><h3>Focus attention on the action</h3><p>Use short clips, purposeful color and well-timed text. Let students notice the gesture before asking them to put it into words.</p><small>Cognitive Theory of Multimedia Learning · Mayer, 2017</small></article>
      <article class="note"><h3>Model, coach, then fade prompts</h3><p>Make sentence building visible. Move from full sentence frames to key words and new pictures as students are ready.</p><small>Cognitive Apprenticeship · Collins and colleagues, 1991</small></article>
      <article class="note blue"><h3>Check learning along the way</h3><p>Add partner feedback, fresh scenes and chances to revise. The final project brings together oral or written Chinese and a meaningful gesture.</p></article>
    </div>
    <p class="status-note">The redesigned sequence is planned. Classroom evaluation is a future step.</p>`;
}

function renderDay() {
  const lesson = lessons[selectedLesson];
  dialog.querySelectorAll("[data-day]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.day) === selectedLesson));
  });
  document.querySelector("#day-card").innerHTML = `
    <p class="eyebrow">Day ${selectedLesson + 1} · ${lesson.focus}</p>
    <h3>${lesson.title}</h3>
    <dl class="lesson-details">
      <div><dt>Goal</dt><dd>${lesson.goal}</dd></div>
      <div><dt>In class</dt><dd>${lesson.activity}</dd></div>
      <div><dt>Learning check</dt><dd>${lesson.check}</dd></div>
    </dl>
    ${lesson.resource ? `<button type="button" class="action" data-open="materials" data-resource="${lesson.resource}">Open ${resources[lesson.resource].title}</button>` : ""}`;
}

function pageControls(page, count, dataset) {
  if (count < 2) return "";
  return `<div class="page-controls">
    <button type="button" data-${dataset}="-1" aria-disabled="${page === 0}">Previous</button>
    <span role="status">Page ${page + 1} of ${count}</span>
    <button type="button" data-${dataset}="1" aria-disabled="${page + 1 === count}">Next</button>
  </div>`;
}

function preview(resource, page) {
  return `<img class="preview-image" src="assets/${resource.file}-${page + 1}.webp" alt="${resource.pages[page]}">`;
}

function renderLessonSlide(direction) {
  const resource = resources.conversation;
  document.querySelector("#lesson-slide").innerHTML = `
    <header class="slide-heading"><h3>Let’s Talk</h3><p>${resource.pages[selectedSlide]}</p></header>
    ${preview(resource, selectedSlide)}
    ${pageControls(selectedSlide, resource.pages.length, "slide-step")}
    <a class="action subtle" href="assets/conversation.pdf" target="_blank" rel="noopener">Open full slide deck (PDF)</a>`;
  if (direction) dialog.querySelector(`[data-slide-step="${direction}"]`).focus();
}

function renderMaterialCards() {
  document.querySelector("#materials-grid").innerHTML = Object.entries(resources).map(([id, resource]) => `
    <button type="button" class="resource-card" data-resource-id="${id}">
      <span class="resource-cover">${resource.pages
        ? `<img loading="lazy" src="assets/${resource.file}-1.webp" alt="">`
        : `<span class="play-mark" aria-hidden="true"></span>`}</span>
      <span class="resource-info"><small>${resource.type}</small><strong>${resource.title}</strong><span>${resource.description}</span></span>
    </button>`).join("");
}

function openResource(id, focus = true) {
  activeResource = id;
  resourcePage = 0;
  const resource = resources[id];
  panelTitle.textContent = resource.title;
  panelBody.innerHTML = `
    <button type="button" class="action subtle back" data-all-materials>All teaching materials</button>
    <p class="panel-intro">${resource.description}</p>
    <div id="resource-preview"></div>`;

  if (resource.pages) {
    renderResourcePage();
  } else {
    panelBody.querySelector("#resource-preview").innerHTML = `
      <div class="video-cover">
        <span class="play-mark" aria-hidden="true"></span>
        <button class="action" type="button" data-load-video>Load classroom video</button>
      </div>`;
  }
  panelBody.scrollTop = 0;
  if (focus) panelTitle.focus({ preventScroll: true });
}

function renderResourcePage(direction) {
  const resource = resources[activeResource];
  document.querySelector("#resource-preview").innerHTML = `
    ${preview(resource, resourcePage)}
    ${pageControls(resourcePage, resource.pages.length, "resource-step")}
    <div class="slide-extras">
      <a class="action" href="assets/${resource.file}.pdf" target="_blank" rel="noopener">Open printable PDF</a>
      ${resource.original ? `<a class="action subtle" href="assets/${resource.file}.${resource.original.extension}" download>${resource.original.label}</a>` : ""}
    </div>`;
  if (direction) dialog.querySelector(`[data-resource-step="${direction}"]`).focus();
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.getAttribute("aria-disabled") === "true") return;

  if (button.dataset.open) {
    openPanel(button.dataset.open, { resource: button.dataset.resource });
  } else if (button.id === "close-panel") {
    dialog.close();
  } else if (button.dataset.lessonView) {
    lessonView = button.dataset.lessonView;
    renderLessonView();
  } else if (button.dataset.day !== undefined) {
    selectedLesson = Number(button.dataset.day);
    renderDay();
  } else if (button.dataset.slideStep) {
    selectedSlide += Number(button.dataset.slideStep);
    renderLessonSlide(button.dataset.slideStep);
  } else if (button.dataset.resourceId) {
    openResource(button.dataset.resourceId);
  } else if (button.dataset.resourceStep) {
    resourcePage += Number(button.dataset.resourceStep);
    renderResourcePage(button.dataset.resourceStep);
  } else if (button.hasAttribute("data-all-materials")) {
    const previous = activeResource;
    openPanel("materials");
    dialog.querySelector(`[data-resource-id="${previous}"]`).focus();
  } else if (button.hasAttribute("data-load-video")) {
    const box = button.closest(".video-cover");
    box.className = "video-player";
    box.innerHTML = `
      <video controls playsinline preload="metadata" aria-label="Classroom teaching demo">
        <source src="assets/${resources.demo.file}" type="video/mp4">
      </video>
      <a class="action subtle" href="assets/${resources.demo.file}" target="_blank" rel="noopener">Open video separately</a>`;
    box.querySelector("video").focus();
  }
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => {
  dialog.querySelector("video")?.pause();
  panelBody.replaceChildren();
  if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
});
