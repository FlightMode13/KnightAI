// Register a Web App in Firebase and paste its firebaseConfig here.
// Enable Google as the only sign-in provider and authorize your site's domain.



const firebaseConfig = {
    apiKey: "AIzaSyDQe_fxLXDoB996zESxPoZhIiUHYqv8V1E",
    authDomain: "knight-ai-6df51.firebaseapp.com",
    projectId: "knight-ai-6df51",
    storageBucket: "knight-ai-6df51.firebasestorage.app",
    messagingSenderId: "1012905331262",
    appId: "1:1012905331262:web:0a993ecc99e89601a31f6f",
    measurementId: "G-WGZNDLX41W"
  };

const STORAGE_KEY = "knightai-google-v1";
const THEME_KEY = "knightai-theme";
// Update this version when either sign-in policy changes.
const POLICY_VERSION = "2026-12-08";
let auth;
let firebaseAuth;
let firestore;
let signedInUser = null;

const industryNames = {
  professional: "Professional & Financial Services",
  realestate: "Real Estate",
  marketing: "Marketing & Creative Services"
};

const industryActivities = {
  professional: ["Client communication", "Research", "Preparing reports", "Document preparation", "Data entry", "Scheduling", "Reviewing information", "Creating presentations", "Other"],
  realestate: ["Client communication", "Property research", "Listing preparation", "Scheduling showings", "Follow-ups", "Document preparation", "Market research", "Data entry", "Other"],
  marketing: ["Writing content", "Social media", "Client communication", "Research", "Creating campaigns", "Brainstorming", "Editing", "Reports/analytics", "Other"]
};

const scale = (labels) => labels.map((label, index) => ({ value: String(index + 1), label }));
const frequencyOptions = scale(["Rarely", "Occasionally", "Weekly", "Daily", "Multiple times per day"]);
const amountOptions = scale(["Very little", "A little", "A moderate amount", "A lot", "A very large amount"]);

const generalQuestions = [
  { id: "industry", number: 1, title: "What industry best describes your business?", type: "single", options: Object.entries(industryNames).map(([value, label]) => ({ value, label })) },
  { id: "employees", number: 2, title: "How many employees does your business have?", type: "single", options: ["1–5", "6–20", "21–50", "51–100"].map((label, index) => ({ value: ["1-5", "6-20", "21-50", "51-100"][index], label })) },
  { id: "digitalTools", number: 3, title: "How much do you use digital tools?", type: "single", options: scale(["Very limited", "Somewhat limited", "Moderate", "Extensive", "Highly integrated"]) },
  { id: "processes", number: 4, title: "Does your team follow the same steps each time?", type: "single", options: scale(["Most employees do tasks differently", "A few processes are standardized", "Important processes are generally consistent", "Most processes are standardized", "Processes are clearly documented and consistently followed"]) },
  { id: "repetitiveWork", number: 5, title: "How much work is repetitive?", type: "single", options: scale(["Very little", "A small amount", "A moderate amount", "A large amount", "A very large amount"]) },
  { id: "taskFrequency", number: 6, title: "How often do you repeat tasks?", type: "single", options: frequencyOptions },
  { id: "information", number: 7, title: "How organized are your files and notes?", type: "single", options: scale(["Very difficult to organize or access", "Somewhat disorganized", "Moderately organized", "Well organized", "Highly organized and easy to access"]) },
  { id: "techComfort", number: 8, title: "How comfortable is your team with new tools?", type: "single", options: scale(["Not comfortable", "Slightly comfortable", "Somewhat comfortable", "Very comfortable", "Extremely comfortable"]) },
  { id: "changeWillingness", number: 9, title: "Would you change how you work if a new tool helped?", type: "single", options: scale(["Not willing", "Slightly willing", "Somewhat willing", "Very willing", "Extremely willing"]) },
  { id: "testWillingness", number: 10, title: "How likely are you to try AI this month?", type: "single", options: scale(["Very unlikely", "Unlikely", "Unsure", "Likely", "Very likely"]) },
  { id: "timeConsuming", number: 11, title: "What is the most time-consuming task in your business?", type: "text", placeholder: "Describe the task..." },
  { id: "mostRepeated", number: 12, title: "What task do you or your employees repeat most often?", type: "text", placeholder: "For example, answering common customer questions" },
  { id: "lessTime", number: 13, title: "What task would you most like to spend less time doing?", type: "text", placeholder: "Describe the task..." },
  { id: "currentMethod", number: 14, title: "Briefly describe how you currently complete that task.", type: "text", placeholder: "What tools and steps do you use now?", multiline: true }
];

const industryQuestionSets = {
  professional: [
    { id: "activities", number: 15, title: "Which activities take up the most time?", type: "multi", options: industryActivities.professional },
    { id: "similarWork", number: 16, title: "How much client work involves similar emails or documents?", type: "single", options: scale(["Very little", "A little", "A moderate amount", "A lot", "A very large amount"]) },
    { id: "researchFrequency", number: 17, title: "How often do employees need to research or summarize information for clients?", type: "single", options: frequencyOptions },
    { id: "desiredImprovement", number: 18, title: "What type of client work would you most like to make faster or easier?", type: "text" },
    { id: "requiredInformation", number: 19, title: "What information do you need for that task?", type: "text", multiline: true }
  ],
  realestate: [
    { id: "activities", number: 15, title: "Which activities take up the most time?", type: "multi", options: industryActivities.realestate },
    { id: "similarWork", number: 16, title: "How often do you send similar messages or follow-ups to clients?", type: "single", options: frequencyOptions },
    { id: "researchFrequency", number: 17, title: "How much time goes into property or market research?", type: "single", options: amountOptions },
    { id: "desiredImprovement", number: 18, title: "What part of the real estate process would you most like to make faster?", type: "text" },
    { id: "requiredInformation", number: 19, title: "What information do you usually need to gather for that process?", type: "text", multiline: true }
  ],
  marketing: [
    { id: "activities", number: 15, title: "Which activities take up the most time?", type: "multi", options: industryActivities.marketing },
    { id: "similarWork", number: 16, title: "How often do you create similar types of content for clients?", type: "single", options: frequencyOptions },
    { id: "researchFrequency", number: 17, title: "How much time do you spend on market research?", type: "single", options: amountOptions },
    { id: "desiredImprovement", number: 18, title: "What part of your creative or marketing workflow would you most like to make faster?", type: "text" },
    { id: "requiredInformation", number: 19, title: "What information or materials do you usually need before starting that task?", type: "text", multiline: true }
  ]
};

const closingQuestions = [
  { id: "aiExperience", number: 20, title: "How is your business currently using AI?", type: "single", options: scale(["We don't use AI", "Employees occasionally experiment with AI", "We regularly use AI for a few tasks", "AI is integrated into several workflows", "AI is an established part of our operations"]) },
  { id: "aiTools", number: 21, title: "What AI tools, if any, does your business currently use?", type: "text", optional: true, placeholder: "Leave blank if none" },
  { id: "aiWish", number: 22, title: "What would you like AI to help with most?", type: "text", optional: true, placeholder: "Your biggest wish for AI" }
];

const readinessFactors = [
  { id: "digitalTools", label: "Digital infrastructure", weight: 20 },
  { id: "processes", label: "Process consistency", weight: 15 },
  { id: "information", label: "Information organization", weight: 20 },
  { id: "techComfort", label: "Employee technology comfort", weight: 15 },
  { id: "changeWillingness", label: "Willingness to change", weight: 10 },
  { id: "testWillingness", label: "Willingness to test", weight: 10 },
  { id: "aiExperience", label: "Current AI familiarity", weight: 10 }
];

const opportunityTypes = [
  { id: "communication", title: "Reply to customers", keywords: ["communication", "follow-up", "follow up", "email", "reply", "inbox", "message", "respond"] },
  { id: "research", title: "Summarize information", keywords: ["research", "market", "property", "information", "summar", "reviewing information", "competitor", "trend"] },
  { id: "documents", title: "Draft a document", keywords: ["document", "report", "presentation", "proposal", "listing", "draft", "paperwork"] },
  { id: "content", title: "Plan your posts", keywords: ["content", "social", "creative", "campaign", "writing", "brainstorm", "editing", "post"] },
  { id: "operations", title: "Organize routine tasks", keywords: ["data entry", "schedul", "analytics", "organize", "admin", "calendar", "tracking"] }
];

const defaultState = () => ({ users: {}, theme: "dark" });
let appState = loadState();
let activeQuestionIndex = 0;
let notificationTimeout;
let pendingProfilePhoto = null;

function loadState() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return data && typeof data === "object" && data.users ? { ...defaultState(), ...data } : defaultState();
  } catch { return defaultState(); }
}
let db;
let cloudBaseline = {};
let saveQueue = Promise.resolve();
let deletingData = false;
let browserOnly = false;
const draftKey = uid => `knightai-draft-${uid}`;
let cloudErrorCode = "";
function localNotice() {
  const cause = cloudErrorCode === "permission-denied"
    ? "Firestore denied access to your account’s progress."
    : "KnightAI could not reach Firestore.";
  return cause + " (" + cloudErrorCode + ") Your progress is saved in this browser. Select Retry cloud sync to reconnect.";
}
function readDraft(uid) {
  try { return JSON.parse(localStorage.getItem(draftKey(uid))); }
  catch { return null; }
}

function progressRef(uid) {
  return firestore.doc(db, "knightAIProgress", uid);
}
function progressData(user, index) {
  return JSON.parse(JSON.stringify({
    profile: user.profile, answers: user.answers, completed: user.completed,
    checklist: user.checklist, savedPrompt: user.savedPrompt,
    industryWork: user.industryWork, milestones: user.milestones, tracking: user.tracking, library: user.library, lastWorkflow: user.lastWorkflow,
    questionIndex: index
  }));
}
function syncStatus(message) {
  document.getElementById("syncStatus").textContent = message;
  document.getElementById("retrySync").hidden = !(browserOnly && signedInUser) && !message.startsWith("Cloud save failed");
}
function saveState() {
  const uid = signedInUser?.uid;
  const user = currentUser();
  if (!uid || !user || deletingData) return Promise.resolve(false);
  const data = progressData(user, activeQuestionIndex);
  if (browserOnly) {
    try {
      localStorage.setItem(draftKey(uid), JSON.stringify({ version: POLICY_VERSION, data }));
      syncStatus(localNotice());
      return Promise.resolve(true);
    } catch {
      syncStatus("Cloud save failed. Browser storage is unavailable. Keep this tab open.");
      return Promise.resolve(false);
    }
  }
  syncStatus("Saving to your KnightAI account…");
  const operation = saveQueue.then(async () => {
    if (signedInUser?.uid !== uid || auth.currentUser?.uid !== uid) return false;
    const fields = Object.keys(data).filter(key =>
      JSON.stringify(data[key]) !== JSON.stringify(cloudBaseline[key]));
    if (fields.length) {
      await firestore.setDoc(progressRef(uid), data, { mergeFields: fields });
      cloudBaseline = data;
    }
    if (signedInUser?.uid === uid) syncStatus("Saved to your KnightAI account.");
    return true;
  }).catch(error => {
    if (signedInUser?.uid !== uid) return false;
    if (["permission-denied", "unavailable", "deadline-exceeded"].includes(error.code)) {
      browserOnly = true;
      cloudErrorCode = error.code;
      return saveState();
    }
    syncStatus(`Cloud save failed (${error.code || "unknown error"}). Keep this tab open and select Retry cloud sync.`);
    return false;
  });
  saveQueue = operation;
  return operation;
}
let reconnecting = false;
async function retryCloudSync() {
  if (!browserOnly) return saveState();
  if (reconnecting || deletingData || !currentUser()) return;
  const uid = signedInUser.uid;
  const data = progressData(currentUser(), activeQuestionIndex);
  reconnecting = true;
  syncStatus("Connecting to Firestore…");
  const operation = firestore.runTransaction(db, async transaction => {
    const ref = progressRef(uid);
    const snapshot = await transaction.get(ref);
    const remote = snapshot.data();
    if (remote?.profile && JSON.stringify(progressData(remote, remote.questionIndex)) !== JSON.stringify(data)) {
      return false;
    }
    transaction.set(ref, {
      ...data, consent: { version: POLICY_VERSION, acceptedAt: firestore.serverTimestamp() }
    }, { merge: true });
    return true;
  });
  saveQueue = operation.catch(() => false);
  try {
    const uploaded = await operation;
    if (signedInUser?.uid !== uid || deletingData) return;
    if (!uploaded) {
      syncStatus("A different copy is saved online. Reload to choose which progress to keep.");
      return;
    }
    cloudBaseline = data;
    browserOnly = false;
    // Save edits made while the transaction was running before clearing the local copy.
    if (await saveState()) localStorage.removeItem(draftKey(uid));
  } catch (error) {
    if (signedInUser?.uid === uid) {
      cloudErrorCode = error.code;
      syncStatus(localNotice());
    }
  } finally {
    reconnecting = false;
  }
}
document.getElementById("retrySync").addEventListener("click", retryCloudSync);
window.addEventListener("online", () => { if (browserOnly) retryCloudSync(); });
function currentUser() { return signedInUser ? appState.users[signedInUser.uid] : null; }
function currentQuestions() {
  const industry = currentUser()?.answers?.industry || currentUser()?.profile?.industry || "professional";
  return [...generalQuestions, ...(industryQuestionSets[industry] || industryQuestionSets.professional), ...closingQuestions];
}
function notify(message) {
  const element = document.getElementById("announcement");
  element.textContent = message;
  element.hidden = false;
  clearTimeout(notificationTimeout);
  notificationTimeout = setTimeout(() => { element.hidden = true; }, 3500);
}
function setTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Local file previews may restrict browser storage.
  }
  document.querySelector('meta[name="theme-color"]').content = next === "dark" ? "#09162b" : "#f4f7fc";
  const button = document.getElementById("themeToggle");
  button.setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} mode`);
  button.innerHTML = next === "dark" ? '☀ <span>Light</span>' : '☾ <span>Dark</span>';
}
function updateNavigation() {
  drawPages();
  const loggedIn = !!currentUser();
  document.querySelectorAll(".member-only").forEach(element => { element.hidden = !loggedIn; });
  const button = document.getElementById("accountButton");
  document.getElementById("headerAccountLabel").textContent = loggedIn ? (signedInUser?.displayName || "Google account") : "Sign in";
  button.dataset.view = loggedIn ? "settings" : "signin";
  button.setAttribute("aria-label", loggedIn ? `Account settings, signed in as ${(signedInUser?.displayName || "Google account")}` : "Sign in");
  const avatar = document.getElementById("headerAvatar");
  avatar.hidden = !loggedIn;
  if (loggedIn) updateAvatar(avatar, currentUser().photo, (signedInUser?.displayName || "Google account"));
  const start = document.querySelector(".header-start");
  start.hidden = loggedIn || byId("homeView").classList.contains("active") || byId("authView").classList.contains("active");
  document.querySelectorAll("[data-assessment-start]").forEach(button => {
    button.dataset.view = loggedIn ? "dashboard" : "signup";
    button.textContent = loggedIn ? (currentUser().completed ? "My plan" : "Continue") : "Start assessment";
  });
}
function updateAvatar(element, photo, email) {
  element.replaceChildren();
  if (photo) {
    const image = document.createElement("img");
    image.src = photo;
    image.alt = "";
    element.append(image);
  } else {
    element.textContent = (email || "K").slice(0, 1).toUpperCase();
  }
}
// Old bookmarks lead to the same content in the shorter flow.
const aliases = {dashboard:"plan", "next-move":"plan", saved:"workbench",
  recommendations:"results", tools:"workbench", features:"platform"};
const publicSections = {"how-it-works":"platform", opportunity:"platform", industries:"platform",
  workflow:"resources", why:"about", outcomes:"about", roadmap:"about", impact:"about"};
const memberPages = new Set(["profile","assessment","plan","results","checklist","workbench","settings"]);
const titles = {checklist:"Tasks", results:"Scores & ideas", plan:"My plan", workbench:"Templates", assessment:"Questions", profile:"My business",
  settings:"Settings", sample:"Example", auth:"Sign in", platform:"How it works", resources:"Guides",
  about:"About", team:"Team", contact:"Contact", terms:"Terms", privacy:"Privacy"};
const header = document.querySelector(".site-header");
const navigation = header.querySelector("nav");
navigation.className = "simple-nav";
const more = makeElement("details","simple-more");
const links = makeElement("div");
more.append(makeElement("summary","","More"),links);
const compact = matchMedia("(max-width: 980px)");
const drawer = makeElement("dialog","page-drawer");
drawer.setAttribute("aria-label","Site menu");
const toggle = makeElement("button","button button-outline menu-toggle","☰ Menu");
const dismiss = makeElement("button","button button-quiet","Close ×");
toggle.setAttribute("aria-haspopup","dialog");
header.prepend(toggle);
header.after(drawer);
drawer.append(dismiss);
function placeNavigation() {
  if (compact.matches) drawer.append(navigation);
  else {
    if (drawer.open) drawer.close();
    header.after(navigation);
  }
}
placeNavigation();
compact.addEventListener?.("change",placeNavigation);
toggle.onclick = () => drawer.showModal();
dismiss.onclick = () => drawer.close();
drawer.onclick = event => {
  if (event.target === drawer && event.clientX > drawer.getBoundingClientRect().right) drawer.close();
};
const symbols = {
  home:"M3 10 12 3 21 10V21H15V14H9V21H3Z",
  sample:"M5 3V21L20 12Z",
  platform:"M3 6H21M3 12H21M3 18H15",
  resources:"M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  plan:"M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7M9 15L11 17L15 13",
  checklist:"M3 6L5 8L9 4M12 6H21M3 15L5 17L9 13M12 15H21",
  results:"M4 20V12M12 20V4M20 20V8",
  workbench:"M3 4H21V20H3ZM3 9H21M9 9V20",
  team:"M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 20a6 6 0 0 1 12 0M4 6a3 3 0 0 0 0 6M20 6a3 3 0 0 1 0 6M2 19v-1q0-3 3-3M22 19v-1q0-3-3-3",
  dashboard:"M4 20L5 15L17 3L21 7L9 19Z"
};

function navLink(view, title) {
  const link = makeElement("a","",title);
  link.href = "#" + view;
  link.dataset.view = view;
  if (symbols[view]) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("width","20");
    svg.setAttribute("height","20");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("aria-hidden","true");
    const path = document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d",symbols[view]);
    svg.append(path);
    link.prepend(svg);
  }
  return link;
}
function drawPages() {
  const user = currentUser();
  const active = document.querySelector(".view.active")?.dataset.viewName;
  const key = ["assessment","profile"].includes(active) ? "dashboard" : active;
  const main = makeElement("div","nav-set");
  const explore = makeElement("div","nav-set");
  if (user?.completed) {
    main.append(navLink("plan","My plan"),navLink("checklist","Tasks"),navLink("results","Scores & ideas"),navLink("workbench","Templates"));
  } else {
    main.append(navLink("home","Home"));
    if (user) main.append(navLink("dashboard","My assessment"));
    else main.append(navLink("sample","Try an example"));
  }
  explore.append(navLink("platform","How it works"),navLink("resources","Guides"));
  links.replaceChildren();
  for (const item of ["about","team","contact"]) links.append(navLink(item,titles[item]));
  if (user) links.append(navLink("settings","Settings"));
  more.open = !!links.querySelector('[data-view="' + key + '"]');
  explore.append(more);
  navigation.replaceChildren(main,explore);
  navigation.querySelectorAll("a").forEach(link => {
    if (link.dataset.view === key) link.setAttribute("aria-current","page");
  });
}
document.addEventListener("keydown",event => {
  if (event.key === "Escape" && more.open && !drawer.open) {
    more.open = false;
    more.querySelector("summary").focus();
  }
});
function fold(title,...nodes) {
  const section = makeElement("details","simple-fold");
  section.append(makeElement("summary","",title),...nodes);
  return section;
}
function simplifyPage() {
  const one = selector => document.querySelector(selector);
  const brand = makeElement("span","home-wordmark","Knight");
  brand.append(makeElement("span","brand-highlight","AI"));
  byId("heroHeading").replaceChildren(brand,makeElement("span","home-promise","Find where AI can save you time."));
  one(".landing-intro > p:not(.eyebrow)").textContent = "Tell us how your business works. Get a free 30-day plan and AI templates tailored to your team.";
  one(".landing-intro .eyebrow").textContent = "AI planning for small businesses";
  one(".trust-list").remove();
  const sample = one(".hero-actions a");
  sample.href = "#sample";
  sample.dataset.view = "sample";
  sample.textContent = "Try a sample";
  const paths = makeElement("nav","home-paths section-wrap");
  paths.setAttribute("aria-label","Explore KnightAI");
  for (const [key,label] of [["platform","How it works"],["resources","Field guides"],["team","Meet the team"]]) {
    const link = navLink(key,label);
    link.append(makeElement("span","path-arrow","↗"));
    paths.append(link);
  }
  byId("homeView").append(paths);
  one(".home-sample-link").remove();
  const example = one(".landing-preview");
  example.replaceChildren(makeElement("p","eyebrow","KnightAI · Sample plan"),
    makeElement("h2","","Reply to customers faster"));
  ["Pick a common question.","Ask AI to draft a reply.","Check it before sending."].forEach((step,i) => {
    const row = makeElement("div","sample-step");
    row.append(makeElement("span","",i+1),makeElement("strong","",step));
    example.append(row);
  });
  one("#profileForm button[type=submit]").textContent = "Next";
  one("#profileView h1").textContent = "Your business";
  one("#settingsView [data-view=dashboard]").textContent = "Back";
  one("#workbenchView h1").textContent = "Templates";
  one("#workbenchView .page-intro p:last-child").textContent = "Edit the text, then copy it into your AI tool.";
  one("#workbenchView .tip-box").remove();
  one("#workbenchView .editor-label").textContent = "Your instructions";
  setText("copyPromptButton","Copy text");
  setText("savePromptButton","Save");
  const tools = fold("Which AI tool can I use?",byId("toolTypes"));
  tools.id = "simple-tools";
  one("#workbenchView .app-container").append(tools);
  const card = one("#planView .surface-card");
  card.querySelector("h2").remove();
  card.querySelector(".eyebrow").remove();
  card.querySelector("[data-view=results]").remove();
  card.querySelector("[data-view=workbench]").textContent = "Try a template";
  const scores = makeElement("div","app-container");
  scores.append(makeElement("h1","","Scores & ideas"),one("#resultsView .score-grid"),
    one("#resultsView .results-grid"),one("#resultsView .help-note"),byId("editAnswersButton"));
  scores.querySelector(".help-note").textContent = "These estimates use your answers. Actual time savings may vary.";
  byId("resultsView").replaceChildren(scores);
  const tasks = makeElement("section","view app-view");
  tasks.id = "tasksView";
  tasks.dataset.viewName = "checklist";
  const container = makeElement("div","app-container narrow");
  const panel = makeElement("div","surface-card");
  panel.id = "plan-tasks";
  const status = makeElement("p","help-note");
  status.id = "task-count";
  status.setAttribute("role","status");
  container.append(makeElement("h1","","My tasks"),status,panel);
  tasks.append(container);
  byId("planView").after(tasks);
  const taskLink = navLink("checklist","View tasks");
  taskLink.className = "button button-outline";
  one("#planView .form-actions").prepend(taskLink);
  for (const page of [tasks,byId("resultsView"),byId("planView"),byId("workbenchView")]) {
    const heading = page.querySelector("h1");
    heading.id ||= page.id + "-title";
    page.setAttribute("aria-labelledby",heading.id);
  }
  one("#planView .eyebrow").textContent = "My 30-day plan";
  one("#planView .form-actions").classList.add("simple-actions");
  byId("dashboardView").remove();

  byId("dashboardTour").remove();
}
function showView(requestedView, updateHistory = true) {
  if (drawer.open) drawer.close();

  let view = aliases[requestedView] || publicSections[requestedView] || requestedView;
  const user = currentUser();
  if (["signup","signin"].includes(view) || (memberPages.has(view) && !user)) view = "auth";
  if (["plan","checklist","results","workbench"].includes(view) && !user?.completed) view = "assessment";
  if (view === "assessment" && !user?.profile.businessName) view = "profile";
  const views = [...document.querySelectorAll(".view")];
  if (!views.some(node => node.dataset.viewName === view)) view = "home";
  views.forEach(node => node.classList.toggle("active",node.dataset.viewName === view));
  if (view === "contact") byId("instagramFrame").src = byId("instagramFrame").dataset.src;
  if (view === "profile") renderProfile();
  if (view === "assessment") {
    if (user.completed) activeQuestionIndex = 2;
    renderQuestion();
  }
  const tools = byId("simple-tools");
  if (view === "plan") renderPlan();
  if (view === "results") renderResults();
  if (view === "checklist") {
    const host = byId("plan-tasks");
    host.replaceChildren();
    taskPanel(host,user);
  }
  if (view === "workbench") {
    renderWorkbench();
    tools.open = requestedView === "tools";
  }
  if (view === "settings") renderSettings();
  updateNavigation();
  const target = publicSections[requestedView] ? byId(requestedView === "workflow" ? "workflowQuestionsHeading" : requestedView) :
    view === "workbench" && tools.open ? tools : null;
  const hash = target ? requestedView : view;
  if (updateHistory && location.hash !== "#" + hash) history.pushState({view:hash},"","#" + hash);
  document.title = titles[view] ? titles[view] + " | KnightAI" : "KnightAI";
  if (target) {
    target.style.scrollMarginTop = (header.offsetHeight + 16) + "px";
    target.scrollIntoView({behavior:"instant"});
  } else window.scrollTo({top:0,behavior:"instant"});
  const focus = target?.querySelector("summary") || document.querySelector(".view.active h1");
  if (focus) {
    if (focus.tagName === "H1") focus.tabIndex = -1;
    focus.focus({preventScroll:true});
  }
}

function authError(text) {
  const message = document.getElementById("authMessage");
  message.textContent = text;
  message.hidden = false;
}

const googleButton = document.getElementById("googleSignInButton");
const signInForm = document.getElementById("googleSignInForm");
const consentBoxes = [...signInForm.querySelectorAll('input[type="checkbox"]')];
let authReady = false;
let popupOpen = false;
let loadingAccount = false;
let pendingAcceptance = false;

function updateGoogleButton() {
  const bothChecked = consentBoxes.every(box => box.checked);
  googleButton.disabled = !bothChecked || !authReady || popupOpen || loadingAccount || !!signedInUser;
  setText("consentInstructions", bothChecked
    ? "Both boxes checked."
    : "Check both boxes to enable Google sign-in.");
}

signInForm.addEventListener("change", updateGoogleButton);
signInForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (googleButton.disabled || !signInForm.reportValidity()) return;
  popupOpen = true;
  pendingAcceptance = true;
  updateGoogleButton();
  document.getElementById("authMessage").hidden = true;
  try {
    await firebaseAuth.signInWithPopup(auth, new firebaseAuth.GoogleAuthProvider());
  } catch (error) {
    pendingAcceptance = false;
    const messages = {
      "auth/popup-closed-by-user": "Google sign-in was cancelled.",
      "auth/popup-blocked": "Allow pop-ups for this site and try again.",
      "auth/unauthorized-domain": "This domain needs to be authorized in Firebase Authentication."
    };
    authError(messages[error.code] || "Google sign-in failed. Please try again.");
  } finally {
    popupOpen = false;
    updateGoogleButton();
  }
});

function renderProfile() {
  const profile = currentUser().profile || {};
  profileFields("businessDescription", profile);
  if (!byId("optional-business")) {
    const fields = ["", ...Object.keys(extraFields)].map(key => byId("businessDescription"+key).parentElement);
    const extra = fold("More details (optional)", ...fields);
    extra.id = "optional-business";
    byId("profileForm").querySelector(".form-grid").append(extra);
  }
  document.getElementById("businessName").value = profile.businessName || "";
  document.getElementById("industry").value = profile.industry || currentUser().answers.industry || "";
  document.getElementById("employeeCount").value = profile.employees || currentUser().answers.employees || "";
  document.getElementById("businessDescription").value = profile.description || "";
}
function submitProfile(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const user = currentUser();
  const oldIndustry = user.answers.industry;
  const industry = document.getElementById("industry").value;
  user.profile = { ...readFields("businessDescription"), businessName: document.getElementById("businessName").value.trim(), industry, employees: document.getElementById("employeeCount").value, description: document.getElementById("businessDescription").value.trim() };
  user.answers.industry = industry;
  user.answers.employees = user.profile.employees;
  if (oldIndustry && oldIndustry !== industry) switchIndustry(user, oldIndustry, industry);
  if (oldIndustry && oldIndustry !== industry) ["activities", "activityOther", "similarWork", "researchFrequency", "desiredImprovement", "requiredInformation"].forEach(id => delete user.answers[id]);
  activeQuestionIndex = 0;
  user.completed = false;
  saveState();
  showView("assessment");
}

/* Assessment: a single question per screen, with branch-specific questions. */
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}
function renderQuestion() {
  const questions = currentQuestions();
  activeQuestionIndex = Math.max(2, Math.min(activeQuestionIndex, questions.length - 1));
  const question = questions[activeQuestionIndex];
  const answer = currentUser().answers[question.id];
  const content = document.getElementById("questionContent");
  content.replaceChildren();
  if (content.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    content.getAnimations().forEach(animation => animation.cancel());
    content.animate([{opacity:.55, transform:"translateY(4px)"}, {opacity:1, transform:"none"}],
      {duration:180, easing:"ease-out"});
  }
  setText("assessmentHeading", question.title);
  setText("stepCount", `Question ${activeQuestionIndex - 1} of ${questions.length - 2}`);
  const progress = Math.round((activeQuestionIndex - 1) / (questions.length - 2) * 100);
  document.getElementById("assessmentProgressFill").style.width = `${progress}%`;
  document.getElementById("assessmentProgress").setAttribute("aria-valuenow", progress);
  document.getElementById("assessmentMessage").hidden = true;
  if (question.optional) content.appendChild(makeElement("p", "question-description", "Optional"));
  if (question.type === "multi") content.appendChild(makeElement("p", "question-description", "Choose up to 3 activities."));
  if (question.type === "single" || question.type === "multi") {
    const group = makeElement("div", "answer-options");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", question.title);
    const options = question.options.map(option => typeof option === "string" ? { value: option, label: option } : option);
    options.forEach(option => {
      const label = makeElement("label", "answer-option");
      const input = document.createElement("input");
      input.type = question.type === "single" ? "radio" : "checkbox";
      input.name = "answerOption";
      input.value = option.value;
      input.checked = question.type === "single" ? String(answer) === option.value : Array.isArray(answer) && answer.includes(option.value);
      label.append(input, makeElement("span", "", option.label));
      group.appendChild(label);
    });
    content.appendChild(group);
    if (question.type === "multi") {
      const field = makeElement("div", "form-field");
      const label = makeElement("label", "", "If other, specify:"); label.htmlFor = "activityOther";
      const input = document.createElement("input"); input.type = "text"; input.id = "activityOther"; input.maxLength = 200; input.placeholder = "Other activity"; input.value = currentUser().answers.activityOther || "";
      field.append(label, input); content.appendChild(field);
    }
  } else {
    const field = makeElement("div", "form-field");
    const input = document.createElement(question.multiline ? "textarea" : "input");
    if (!question.multiline) input.type = "text";
    input.setAttribute("aria-labelledby","assessmentHeading"); input.id = "textAnswer"; input.name = "textAnswer"; input.maxLength = 600; input.placeholder = question.placeholder || "Your answer...";
    input.value = answer || "";
    field.appendChild(input); content.appendChild(field);
  }
  document.getElementById("previousQuestion").textContent = "Back";
  document.getElementById("nextQuestion").textContent = activeQuestionIndex === questions.length - 1 ? "See my plan" : "Next";
}
function collectAnswer(validate = true) {
  const question = currentQuestions()[activeQuestionIndex];
  const user = currentUser();
  let answer;
  if (question.type === "single") answer = document.querySelector('input[name="answerOption"]:checked')?.value;
  else if (question.type === "multi") answer = [...document.querySelectorAll('input[name="answerOption"]:checked')].map(element => element.value);
  else answer = document.getElementById("textAnswer").value.trim();
  const error = document.getElementById("assessmentMessage");
  if (validate && (!answer || (Array.isArray(answer) && answer.length === 0)) && !question.optional) { error.textContent = "Please answer this question before continuing."; error.hidden = false; return false; }
  if (validate && question.type === "multi" && answer.length > 3) { error.textContent = "Choose no more than 3 activities."; error.hidden = false; return false; }
  if (validate && question.type === "multi" && answer.includes("Other") && !document.getElementById("activityOther").value.trim()) { error.textContent = "Please specify the other activity."; error.hidden = false; return false; }
  if (answer === undefined && !validate) return true;
  if (answer !== undefined) user.answers[question.id] = answer;
  if (question.type === "multi") user.answers.activityOther = answer.includes("Other") ? byId("activityOther").value.trim() : "";
  if (question.id === "industry" && answer !== user.profile.industry) {
    switchIndustry(user, user.profile.industry, answer);
    user.profile.industry = answer;
    ["activities", "activityOther", "similarWork", "researchFrequency", "desiredImprovement", "requiredInformation"].forEach(id => delete user.answers[id]);
  }
  if (question.id === "employees") user.profile.employees = answer;
  user.completed = false;
  return true;
}
function moveQuestion(direction) {
  if (direction < 0) {
    collectAnswer(false);
    if (activeQuestionIndex === 2) { saveState(); return showView("profile"); }
    activeQuestionIndex--;
    saveState();
    return renderQuestion();
  }
  if (!collectAnswer()) return;
  if (activeQuestionIndex === currentQuestions().length - 1) {
    currentUser().completed = true;
    saveState();
    return showView("plan");
  }
  activeQuestionIndex++;
  saveState();
  renderQuestion();
}

/* Transparent illustrative scoring. All values are 1–5, mapped to 0–100. */
function normalizedAnswer(value) { return Math.max(0, Math.min(100, ((Number(value) || 1) - 1) * 25)); }
const byId = id => document.getElementById(id);
const extraFields = { goal: "30-day goal", audience: "Typical audience", tools: "Tools your team uses", tone: "Preferred writing style" };
function profileFields(anchor, profile) {
  for (const [key, label] of Object.entries(extraFields)) {
    const id = anchor + key;
    if (!byId(id)) {
      const field = makeElement("div", "form-field");
      const caption = makeElement("label", "", label + " (optional)");
      caption.htmlFor = id;
      const input = makeElement("input");
      Object.assign(input, { id, type: "text", maxLength: 120 });
      field.append(caption, input);
      byId(anchor).parentElement.parentElement.append(field);
    }
    byId(id).value = profile[key] || "";
  }
}
function readFields(anchor) {
  return Object.fromEntries(Object.keys(extraFields).map(key => [key, byId(anchor + key).value.trim()]));
}

const opportunityFactors = [
  {id:"repetitiveWork", label:"Repetitive workload", weight:30},
  {id:"taskFrequency", label:"Task frequency", weight:25},
  {id:"similarWork", label:"Similar work in your industry", weight:25},
  {id:"researchFrequency", label:"Research demand", weight:20}
];
function calculateScores(answers) {
  const total = factors => Math.round(factors.reduce((sum, f) =>
    sum + normalizedAnswer(answers[f.id]) * f.weight, 0) / 100);
  return { readiness: total(readinessFactors), opportunity: total(opportunityFactors) };
}
function findOpportunities(a, profile = {}) {
  const { readiness, opportunity } = calculateScores(a);
  const typical = {professional:"documents", realestate:"communication", marketing:"content"}[a.industry];
  const activities = a.activities || [];
  const evidence = [
    ["Goal", profile.goal, 24], ["Desired change", a.lessTime, 18],
    ["Industry need", a.desiredImprovement, 16], ["Time spent", a.timeConsuming, 14],
    ["Repeated task", a.mostRepeated, 12], ["AI goal", a.aiWish, 8],
    ["Activity", [...activities, activities.includes("Other") ? a.activityOther : ""].join(" "), 18]
  ];
  return opportunityTypes.map(item => {
    const hits = evidence.filter(([,value]) => item.keywords.some(word =>
      String(value || "").toLowerCase().includes(word)));
    const demand = item.id === "research" ? a.researchFrequency :
      item.id === typical ? a.similarWork : a.taskFrequency;
    const impact = Math.min(100, Math.round(opportunity * .25 + normalizedAnswer(demand) * .2 +
      hits.reduce((sum, hit) => sum + hit[2], 0)));
    const effort = {communication:1, content:1, documents:2, research:2, operations:3}[item.id];
    const difficulty = Math.min(3, effort + Number(readiness < 40));
    return {...item, impact, difficulty, priority: impact - 6 * (difficulty - 1),
      reason: hits.length ? hits.slice(0,3).map(hit => hit[0]).join(" · ") : "General estimate from workload ratings"};
  }).sort((x,y) => y.priority - x.priority || y.impact - x.impact ||
    Number(y.id === typical) - Number(x.id === typical));
}
function getRecommendation() {
  const user = currentUser();
  return findOpportunities(user.answers, user.profile)[0];
}
function checkRow(title, checked, change) {
  const label = makeElement("label", "kai-check");
  const input = makeElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => { change(input.checked); saveState(); });
  label.append(input, makeElement("span", "", title));
  return label;
}
function tracker(user) {
  return user.tracking ??= { done: {}, tasks: [] };
}
function recommendationCheck(user, item, title) {
  const {done} = tracker(user);
  return checkRow(title, !!done[item.id], checked => { done[item.id] = checked; });
}
const taskDrafts = new WeakMap();
function taskPanel(host, user) {
  const {tasks} = tracker(user);
  const panel = makeElement("div", "kai-panel");
  const list = makeElement("div", "kai-list");
  const form = makeElement("form", "kai-add");
  const input = makeElement("input");
  input.placeholder = "Add a task";
  input.value = taskDrafts.get(tasks) || "";
  input.oninput = () => taskDrafts.set(tasks,input.value);
  input.setAttribute("aria-label", "New saved task");
  input.maxLength = 120;
  const add = makeElement("button", "button button-outline", "Add");
  form.append(input, add);
  function updateCount() {
    setText("task-count", tasks.length ? tasks.filter(task => task.done).length + " of " + tasks.length + " completed" : "Add your first task to get started.");
  }
  function draw() {
    list.replaceChildren();
    updateCount();
    for (const task of tasks) {
      const row = makeElement("div", "kai-add");
      const remove = makeElement("button", "kai-remove", "Remove");
      remove.type = "button";
      remove.onclick = () => { tasks.splice(tasks.indexOf(task), 1); draw(); saveState(); };
      row.append(checkRow(task.title, task.done, checked => { task.done = checked; updateCount(); }), remove);
      list.append(row);
    }
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (!input.value.trim()) return;
    if (tasks.length >= 50) return notify("Remove a task before adding more.");
    tasks.push({title: input.value.trim(), done:false});
    taskDrafts.delete(tasks);
    input.focus({preventScroll:true});
    input.value = "";
    draw();
    saveState();
  };
  draw();
  panel.append(form, list);
  host.append(panel);
}
function readinessLabel(score) { return score < 40 ? "Build your foundation" : score < 70 ? "Developing readiness" : "Ready to try a workflow"; }
function opportunityLabel(score) { return score < 40 ? "A focused opportunity" : score < 70 ? "Promising areas to explore" : "Strong potential to investigate"; }
function setText(id, value) { document.getElementById(id).textContent = value; }
function renderResults() {
  const answers = currentUser().answers;
  const { readiness, opportunity } = calculateScores(answers);
  const user = currentUser();
  const ranked = findOpportunities(answers, user.profile);
  setText("readinessScore", readiness); setText("opportunityScore", opportunity);
  setText("readinessStatus", readinessLabel(readiness)); setText("opportunityStatus", opportunityLabel(opportunity));
  document.getElementById("readinessRing").style.setProperty("--gauge-progress", readiness);
  document.getElementById("opportunityRing").style.setProperty("--gauge-progress", opportunity);
  setText("readinessExplanation", "How prepared your team may be to adopt new AI-supported workflows.");
  setText("opportunityExplanation", "How strongly your answers suggest repetitive, frequent tasks worth exploring.");
  const factorList = document.getElementById("readinessFactors"); factorList.replaceChildren();
  factorList.previousElementSibling.textContent = "How your scores work";
  const weakest = [...readinessFactors].sort((a,b) => answers[a.id] - answers[b.id])[0];
  factorList.append(makeElement("small", "", "Ratings from 1 to 5 map to 0, 25, 50, 75 and 100. Each score is the rounded weighted average. Opportunity estimates demand, not financial returns."));
  if (+answers[weakest.id] < 5) factorList.append(makeElement("strong", "", "Lowest readiness rating · " + weakest.label));
  for (const [name, factors] of [["Opportunity", opportunityFactors], ["Readiness", readinessFactors]]) {
    const group = makeElement("details", "kai-factors");
    group.open = false;
    group.append(makeElement("summary", "", name + " breakdown"));
    factorList.append(group);
    factors.forEach(factor => {
    const score = normalizedAnswer(answers[factor.id]);
    const wrapper = makeElement("div");
    const header = makeElement("div", "factor-top");
    header.append(makeElement("span", "", factor.label + " · " + factor.weight + "% weight"), makeElement("strong", "", `${score}/100`));
    const track = makeElement("div", "factor-track"); const fill = makeElement("span"); fill.style.width = `${score}%`; track.append(fill);
    wrapper.append(header, track); group.append(wrapper);
    });
  }
  const opportunities = document.getElementById("opportunityList"); opportunities.replaceChildren();
  opportunities.append(makeElement("small", "", "Higher benefits and less effort move an idea up the list."));
  ranked.slice(0, 3).forEach((item, index) => {
    const row = makeElement("div", "recommendation-item");
    row.append(makeElement("span", "", String(index + 1)));
    const text = makeElement("div"); text.append(makeElement("strong", "", item.title), makeElement("small", "",
      `Impact ${item.impact}/100 · ${["","Low","Moderate","High"][item.difficulty]} effort`),
      makeElement("small", "", item.reason), recommendationCheck(user, item, "Completed"));
    row.append(text); opportunities.append(row);
  });

}

function renderPlan() {
  bindMilestones(currentUser());
  const recommendation = getRecommendation();
  const { readiness } = calculateScores(currentUser().answers);
  setText("planHeading", recommendation.title);
  const user = currentUser();
  setText("planIntroduction", user.profile.goal || user.answers.lessTime || "");
  const phases = [
    {name:"Pick one task", description:"Write down how long it takes today."},
    {name:"Try it with AI", description:readiness < 40 ? "List the steps first. Try one made-up example." : "Try the template with a made-up example."},
    {name:"Check the result", description:"Fix mistakes and count the time you spent."},
    {name:"Decide what to keep", description:"Did it save time without losing quality?"}
  ];
  const list = document.getElementById("planTimeline"); list.replaceChildren();
  const status = makeElement("strong");
  status.setAttribute("role", "status");
  const meter = makeElement("progress","simple-meter");
  meter.max = phases.length;
  meter.setAttribute("aria-label","Plan progress");
  function update() {
    const count = user.checklist.filter(Boolean).length;
    meter.value = count;
    status.textContent = count === phases.length ? "All four weeks complete" : count + " of 4 weeks done";
    const next = user.checklist.findIndex(done => !done);
    list.querySelectorAll(".timeline-item").forEach((row,index) => {
      row.classList.toggle("current-week",index === next);
      row.querySelector("p").hidden = index !== next;
    });
  }
  list.append(status,meter);
  phases.forEach((phase, index) => {
    const item = makeElement("div", "timeline-item");
    const text = makeElement("div");
    text.append(checkRow(`Week ${index+1} · ${phase.name}`, user.checklist[index], checked => {
      user.checklist[index] = checked;
      update();
    }), makeElement("p", "", phase.description));
    item.append(text);
    list.append(item);
  });
  update();

}
const templates = {
  communication: ["Follow-up email", "Draft a client recap with decisions and next steps", "Draft a post-showing follow-up with open questions", "Draft a client update requesting campaign approvals"],
  research: ["Research brief", "Summarize supplied industry notes and cite each source", "Compare supplied property facts in a table with source dates", "Group audience observations by theme and evidence"],
  documents: ["First draft", "Turn meeting notes into a one-page project report", "Write a factual listing from verified features only", "Prepare a creative brief with deliverables and constraints"],
  content: ["Content calendar", "Plan three educational posts about our services", "Outline three posts about the viewing process", "Build a five-day campaign calendar with channels and calls to action"],
  operations: ["Task checklist", "Convert onboarding steps into an owner and deadline checklist", "Organize showing requests into a schedule and flag conflicts", "Build a production checklist with review dates and owners"]
};
function purpose(a, id) {
  return templates[id][{professional:1, realestate:2, marketing:3}[a.industry]];
}
function suggestedPrompt(user, id) {
  const {profile:p, answers:a} = user;
  return [
    industryNames[a.industry] + " · " + (p.businessName || "My business"),
    p.description,
    "Task — " + purpose(a,id) + ".",
    "Audience — " + (p.audience || "[who will read this]"),
    "Tone — " + (p.tone || "[preferred style]"),
    p.goal && "Goal — " + p.goal,
    p.tools && "Format for " + p.tools + ".",
    id === getRecommendation().id && a.currentMethod && "Current process — " + a.currentMethod,
    "Approved inputs — [insert anonymized examples here]",
    "Use only supplied facts. Ask about missing details. Flag uncertainties and finish with a human review checklist."
  ].filter(Boolean).join("\n\n");
}
function renderWorkbench() {
  const user = currentUser();
  const editor = byId("promptEditor");
  const start = getRecommendation().id;
  const library = user.library || {};
  const panel = makeElement("div", "form-field");
  panel.id = "kai-library";
  byId(panel.id)?.remove();
  byId("workbenchContext").after(panel);
  const select = makeElement("select");
  select.id = "kai-template";
  const label = makeElement("label", "", "Choose a task");
  label.htmlFor = select.id;
  const reset = makeElement("button", "button button-outline", "Start over");
  reset.type = "button";
  panel.append(label, select, reset);
  for (const item of findOpportunities(user.answers, user.profile)) {
    const option = makeElement("option");
    option.value = item.id;
    option.dataset.title = templates[item.id][0];
    option.textContent = option.dataset.title + (library[item.id] ? " · Saved" : "");
    select.append(option);
  }
  let active = library[user.lastWorkflow] ? user.lastWorkflow : start;
  let initial;
  function load(fresh = false) {
    if (initial !== undefined && editor.value !== initial && !confirm("Discard unsaved prompt edits?")) {
      select.value = active;
      return;
    }
    active = select.value;
    setText("workbenchTitle", purpose(user.answers, active));
    setText("workbenchContext", "Save one version per task.");
    editor.maxLength = 12000;
    editor.value = (!fresh && library[active]) || suggestedPrompt(user, active);
    initial = editor.value;
    byId("workbenchMessage").hidden = true;
  }
  select.value = active;
  select.onchange = () => load();
  reset.onclick = () => load(true);
  editor.oninput = () => { byId("workbenchMessage").hidden = true; };
  byId("savePromptButton").onclick = async () => {
    const prompt = editor.value.trim();
    if (!prompt) return notify("Write a prompt before saving it.");
    user.library = library;
    library[active] = prompt;
    user.lastWorkflow = active;
    user.savedPrompt = prompt;
    const option = select.selectedOptions[0];
    if (!(await saveState()) || currentUser() !== user) return;
    option.textContent = option.dataset.title + " · Saved";
    if (option.selected && editor.value.trim() === prompt) {
      initial = editor.value;
      setText("workbenchMessage", "Saved.");
      byId("workbenchMessage").hidden = false;
    }
  };
  load();
}
function renderSettings() {
  const user = currentUser();
  const profile = user.profile || {};
  profileFields("settingsDescription", profile);
  pendingProfilePhoto = user.photo || "";
  document.getElementById("settingsBusinessName").value = profile.businessName || "";
  document.getElementById("settingsIndustry").value = profile.industry || user.answers.industry || "professional";
  document.getElementById("settingsEmployees").value = profile.employees || user.answers.employees || "1-5";
  document.getElementById("settingsDescription").value = profile.description || "";
  document.getElementById("profilePhoto").value = "";
  document.getElementById("settingsMessage").hidden = true;
  updateAvatar(document.getElementById("settingsAvatar"), pendingProfilePhoto, (signedInUser?.displayName || "Google account"));
}
async function saveSettings(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const user = currentUser();
  const updatedIndustry = document.getElementById("settingsIndustry").value;
  const message = document.getElementById("settingsMessage");
  try {
    const previous = user.profile.industry;
    const industryChanged = previous && previous !== updatedIndustry;
    user.profile = {
      ...readFields("settingsDescription"),
      businessName: document.getElementById("settingsBusinessName").value.trim(),
      industry: updatedIndustry,
      employees: document.getElementById("settingsEmployees").value,
      description: document.getElementById("settingsDescription").value.trim()
    };
    user.photo = pendingProfilePhoto;
    localStorage.setItem(`knightai-photo-${signedInUser.uid}`, user.photo || "");
    user.answers.industry = updatedIndustry;
    user.answers.employees = user.profile.employees;
    if (industryChanged) {
      ["activities", "activityOther", "similarWork", "researchFrequency", "desiredImprovement", "requiredInformation"].forEach(id => delete user.answers[id]);
      user.completed = false;
      switchIndustry(user, previous, updatedIndustry);
      activeQuestionIndex = 14;
    }
    if (!(await saveState())) return;
    updateNavigation();
    renderSettings();
    notify(industryChanged ? "Changes saved. Please complete your updated industry questions." : "Account changes saved.");
  } catch (error) { message.textContent = error.message || "Couldn't save changes."; message.hidden = false; }
}
function handleProfilePhoto(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 1024 * 1024) {
    event.target.value = "";
    return notify("Choose a JPG, PNG or WebP image smaller than 1 MB.");
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result !== "string" || !reader.result.startsWith("data:image/")) return;
    pendingProfilePhoto = reader.result;
    updateAvatar(document.getElementById("settingsAvatar"), pendingProfilePhoto, (signedInUser?.displayName || "Google account"));
    notify("Picture selected. Choose Save changes to keep it.");
  };
  reader.readAsDataURL(file);
}
function switchIndustry(user, previous, next) {
  const archive = user.industryWork ??= {};
  if (previous && industryNames[previous]) {
    const {library, savedPrompt, lastWorkflow, tracking, checklist, milestones} = user;
    archive[previous] = {library, savedPrompt, lastWorkflow, tracking, checklist, milestones};
  }
  resetWorkflow(user);
  const restored = archive[next];
  if (restored) {
    for (const key of ["library","savedPrompt","lastWorkflow","tracking","checklist","milestones"]) {
      if (restored[key] != null) user[key] = restored[key];
    }
    delete archive[next];
  }
}
function bindMilestones(user) {
  if (!user.completed) return;
  const id = getRecommendation().id;
  user.milestones ??= {[id]:user.checklist};
  user.checklist = user.milestones[id] ??= [false,false,false,false];
}
function resetWorkflow(user) {
  user.milestones = {};
  user.savedPrompt = "";
  user.library = {};
  user.lastWorkflow = "";
  user.tracking = {done:{}, tasks:[]};
  user.checklist = [false, false, false, false];
}
function restartAssessment() {
  if (!confirm("Restart the assessment? Your previous answers, scores, checklist, saved tasks, recommendations and prompt drafts will be cleared. Your account and business profile will stay.")) return;
  const user = currentUser();
  if (!user.profile.businessName) return showView("profile");
  user.answers = { industry: user.profile.industry, employees: user.profile.employees };
  user.completed = false;
  resetWorkflow(user);
  activeQuestionIndex = 0;
  saveState();
  showView("assessment");
  notify("Your assessment has been restarted.");
}
async function deleteAccount() {
  if (!signedInUser || deletingData ||
      !confirm("Delete your saved KnightAI progress from the cloud and this browser?")) return;
  const uid = signedInUser.uid;
  deletingData = true;
  try {
    await saveQueue;
    await firestore.deleteDoc(progressRef(uid));
    const stored = loadState();
    delete stored.users[uid];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    localStorage.removeItem(draftKey(uid));
    localStorage.removeItem(`knightai-photo-${uid}`);
    await firebaseAuth.signOut(auth);
    notify("Saved KnightAI data deleted.");
  } catch {
    notify("Couldn't finish deleting saved data. Please try again.");
  } finally {
    deletingData = false;
  }
}


const sampleAssessment = document.getElementById("sampleAssessment");
sampleAssessment.addEventListener("submit", event => {
  event.preventDefault();
  if (!sampleAssessment.reportValidity()) return;

  const answers = {
    digitalTools: document.getElementById("sampleTools").value,
    processes: document.getElementById("sampleProcesses").value
  };
  const sampleFactors = readinessFactors.filter(factor => Object.hasOwn(answers, factor.id));
  const totalWeight = sampleFactors.reduce((sum, factor) => sum + factor.weight, 0);
  const sampleScore = Math.round(sampleFactors.reduce((sum, factor) =>
    sum + normalizedAnswer(answers[factor.id]) * factor.weight, 0) / totalWeight);
  const [recommendation] = findOpportunities({
    activities: [document.getElementById("sampleTask").value]
  });
  setText("sampleResult", `Sample readiness: ${sampleScore}/100. ${readinessLabel(sampleScore)}. Suggested opportunity: ${recommendation.title}.`);
});


document.querySelectorAll('[data-bio]').forEach(button => {
  const dialog = document.getElementById(button.dataset.bio);
  button.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.bio-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});

// Stable slots keep each file paired with the same bio if cards move.
const portraitSlots = ["arijen-garcia","sariah-turner","kayla-wong","victory-unegbu","joseph-cha","paulo-mazarakis"];
portraitSlots.forEach((id,index) => {
  const card = document.querySelector('[data-bio="' + id + '"]')?.closest("article");
  const filename = "teamprofilepicture" + (index + 1) + ".png";
  for (const host of [card,byId(id)]) {
    const old = host?.querySelector(".portrait img");
    if (!old) continue;
    const photo = new Image();
    photo.alt = "";
    photo.hidden = true;
    const sources = ["assets/" + filename,filename,old.getAttribute("src")];
    photo.onload = () => { photo.hidden = false; };
    photo.onerror = () => { if (sources.length) photo.src = sources.shift(); };
    old.replaceWith(photo);
    photo.src = sources.shift();
  }
});

const guideTrack = byId("guideTrack");
const guides = [...guideTrack.children];
let guideIndex = 0;
guideTrack.setAttribute("aria-label","Guides. Use the left and right arrow keys or swipe.");
const guideDots = makeElement("div","guide-dots");
byId("guideCount").before(guideDots);
guides.forEach((card,i) => {
  const dot = makeElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label",card.querySelector("h2").textContent);
  dot.onclick = () => turnGuide(i-guideIndex);
  guideDots.append(dot);
  card.onclick = () => turnGuide(i-guideIndex);
});
function turnGuide(step) {
  const count = guides.length;
  guideIndex = (guideIndex + step + count) % count;
  guides.forEach((card,i) => {
    const offset = (i-guideIndex+count)%count;
    card.dataset.position = offset === 0 ? "front" : offset === 1 ? "right" : offset === count-1 ? "left" : "back";
    card.setAttribute("aria-hidden",String(offset !== 0));
    guideDots.children[i].setAttribute("aria-current",String(offset === 0));
  });
  setText("guideCount",(guideIndex+1)+" / "+count);
}
byId("guidePrev").onclick = () => turnGuide(-1);
byId("guideNext").onclick = () => turnGuide(1);
guideTrack.parentElement.addEventListener("keydown",event => {
  if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  turnGuide(event.key === "ArrowLeft" ? -1 : 1);
});
let swipeStart;
guideTrack.onpointerdown = event => {
  if (event.pointerType !== "mouse") swipeStart = event.clientX;
};
guideTrack.onpointercancel = () => { swipeStart = undefined; };
guideTrack.onpointerup = event => {
  const distance = event.clientX - swipeStart;
  swipeStart = undefined;
  if (Math.abs(distance) > 36) {
    guideTrack.addEventListener("click",e => e.stopPropagation(),{capture:true,once:true,signal:AbortSignal.timeout(350)});
    turnGuide(distance < 0 ? 1 : -1);
  }
};
turnGuide(0);
document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("contactName").value.trim();
  const subject = document.getElementById("contactSubject").value.trim();
  const message = document.getElementById("contactMessage").value.trim();
  window.location.href = "mailto:knightai2027@gmail.com?subject=" + encodeURIComponent(subject)
    + "&body=" + encodeURIComponent(message + "\n\n" + name);
});



const inkCurve = document.getElementById("inkCurveTemplate");
document.querySelectorAll("details summary span").forEach(phrase => {
  phrase.append(inkCurve.content.cloneNode(true));
});

/* Wire the page together. */
document.getElementById("themeToggle").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
document.getElementById("profileForm").addEventListener("submit", submitProfile);
document.getElementById("assessmentForm").addEventListener("submit", event => { event.preventDefault(); moveQuestion(1); });
document.getElementById("previousQuestion").addEventListener("click", () => moveQuestion(-1));
document.getElementById("editAnswersButton").addEventListener("click", () => { activeQuestionIndex = 0; showView("assessment"); });

document.getElementById("copyPromptButton").addEventListener("click", async () => { try { await navigator.clipboard.writeText(document.getElementById("promptEditor").value); notify("Prompt copied."); } catch { notify("Copy not available here. Select the prompt and copy it manually."); } });
document.getElementById("signOutButton").addEventListener("click", async () => {
  try {
    if (!(await saveState())) return;
    await firebaseAuth.signOut(auth);
    notify("Signed out of KnightAI.");
  } catch {
    notify("Couldn't sign out. Please try again.");
  }
});
document.getElementById("settingsForm").addEventListener("submit", saveSettings);
document.getElementById("profilePhoto").addEventListener("change", handleProfilePhoto);
document.getElementById("removeProfilePhoto").addEventListener("click", () => { pendingProfilePhoto = ""; updateAvatar(document.getElementById("settingsAvatar"), "", (signedInUser?.displayName || "Google account")); notify("Picture removed. Choose Save changes to keep it."); });
document.getElementById("restartAssessmentButton").addEventListener("click", restartAssessment);
document.getElementById("deleteAccountButton").addEventListener("click", deleteAccount);
document.addEventListener("click", event => {
  const button = event.target.closest("[data-view]");
  if (button) { event.preventDefault(); showView(button.dataset.view); }
});
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", event => {
  const target = link.getAttribute("href").slice(1);
  if (link.dataset.view) return;
  if (target === "home" || target === "dashboard" || Object.hasOwn(publicSections,target) || target === "features") { event.preventDefault(); showView(target); }
}));
window.addEventListener("popstate", () => { const page = location.hash.slice(1) || "home"; showView(page, false); });

document.querySelectorAll(".logo-art img").forEach(image => {
  function revealLogo() {
    if (!image.naturalWidth) return;
    image.hidden = false;
    image.previousElementSibling.hidden = true;
  }
  image.addEventListener("load", revealLogo);
  if (image.complete) revealLogo();
});

function currentResumeIndex(record) {
  const industry = record.answers.industry || record.profile.industry;
  const questions = [...generalQuestions, ...(industryQuestionSets[industry] || []), ...closingQuestions];
  const index = questions.findIndex(question => record.answers[question.id] === undefined);
  return index < 0 ? 0 : index;
}

function savedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || "dark";
  } catch {
    return "dark";
  }
}

simplifyPage();
setTheme(savedTheme());
function finishStartup() {
  clearTimeout(window.knightBootTimer);
  byId("knightBoot")?.remove();
}
const initialPage = location.hash.slice(1) || "home";
const restoringAccount = memberPages.has(aliases[initialPage] || initialPage);
if (!restoringAccount || location.protocol === "file:") finishStartup();
showView(initialPage, false);
startGoogleSignIn();

async function startGoogleSignIn() {
  const connectionStatus = document.getElementById("authConnectionStatus");
  if (location.protocol === "file:") {
    connectionStatus.textContent = "Google sign-in requires the hosted site or an authorized localhost address. You can still browse KnightAI in this preview.";
    return;
  }

  const firebaseUrl = "https://www.gstatic.com/firebasejs/12.6.0";
  try {
    const [firebaseAppSdk, authSdk, firestoreSdk] = await Promise.all([
      import(`${firebaseUrl}/firebase-app.js`),
      import(`${firebaseUrl}/firebase-auth.js`),
      import(`${firebaseUrl}/firebase-firestore-lite.js`)
    ]);
    firebaseAuth = authSdk;
    firestore = firestoreSdk;
    const firebaseApp = firebaseAppSdk.initializeApp(firebaseConfig);
    db = firestore.getFirestore(firebaseApp);
    auth = firebaseAuth.initializeAuth(firebaseApp, {
      persistence: firebaseAuth.browserSessionPersistence,
      popupRedirectResolver: firebaseAuth.browserPopupRedirectResolver
    });
    const legacyState = appState;
    appState = defaultState();
    let authCheck = 0;
    firebaseAuth.onAuthStateChanged(auth, async user => {
      const check = ++authCheck;
      const previousUid = signedInUser?.uid;
      signedInUser = null;
      appState = defaultState();
      browserOnly = false;
      cloudBaseline = {};
      saveQueue = Promise.resolve(true);
      activeQuestionIndex = 0;
      pendingProfilePhoto = null;
      authReady = true;
      connectionStatus.hidden = true;
      loadingAccount = !!user;
      updateGoogleButton();
      syncStatus("");
      if (!user) {
        finishStartup();
        if (previousUid) showView("home");
        return;
      }
      const requested = location.hash.slice(1);
      updateNavigation();
      syncStatus("Loading your KnightAI progress…");
      try {
        const ref = progressRef(user.uid);
        const legacy = legacyState.users[user.uid];
        const acceptedBeforePopup = pendingAcceptance;
        pendingAcceptance = false;
        const storedDraft = readDraft(user.uid);
        const draft = acceptedBeforePopup || storedDraft?.version === POLICY_VERSION ? storedDraft : null;
        let data;
        try {
          data = acceptedBeforePopup || draft?.version === POLICY_VERSION
          ? await firestore.runTransaction(db, async transaction => {
              const snapshot = await transaction.get(ref);
              const existing = snapshot.data();
              const importDraft = draft && !existing?.profile;
              const progress = (importDraft ? draft.data : existing) || (legacy
                ? progressData(legacy, currentResumeIndex(legacy))
                : {});
              const consent = { version: POLICY_VERSION, acceptedAt: firestore.serverTimestamp() };
              transaction.set(ref, snapshot.exists() && !importDraft ? { consent } : { ...progress, consent }, { merge: true });
              return progress;
            })
          : (await firestore.getDoc(ref)).data();
          if (check !== authCheck) return;
          if (draft && data &&
              JSON.stringify(progressData(data, data.questionIndex)) !== JSON.stringify(draft.data)) {
            if (confirm("This browser and your cloud account have different progress. Use this browser’s progress in the cloud? Cancel to use the cloud copy.")) {
              await firestore.setDoc(ref, draft.data, { mergeFields: Object.keys(draft.data) });
              data = draft.data;
            }
          }
          if (draft) {
            data = { ...data, consent: { version: POLICY_VERSION } };
            localStorage.removeItem(draftKey(user.uid));
          }
        } catch (error) {
          if (!["permission-denied", "unavailable", "deadline-exceeded"].includes(error.code)) throw error;
          if (check !== authCheck) return;
          cloudErrorCode = error.code;
          browserOnly = true;
          data = draft?.data || legacy;
          if (draft?.version === POLICY_VERSION) data = { ...data, consent: { version: POLICY_VERSION } };
        }
        if (check !== authCheck) return;
        if (!acceptedBeforePopup && data?.consent?.version !== POLICY_VERSION) {
          await firebaseAuth.signOut(auth);
          showView("auth");
          authError("Review both policies and check the boxes to sign in.");
          return;
        }
        if (legacy && !browserOnly) {
          try {
            const photoKey = `knightai-photo-${user.uid}`;
            if (legacy.photo && localStorage.getItem(photoKey) === null) {
              localStorage.setItem(photoKey, legacy.photo);
            }
            const stored = loadState();
            delete stored.users[user.uid];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
            delete legacyState.users[user.uid];
          } catch { /* Keep legacy data if browser cleanup fails. */ }
        }
        const record = {
          profile: {}, answers: {}, completed: false,
          checklist: [false, false, false, false], savedPrompt: "", ...data
        };
        if (record.savedPrompt && !record.library) {
          record.lastWorkflow = findOpportunities(record.answers, record.profile)[0].id;
          record.library = {[record.lastWorkflow]: record.savedPrompt};
        }
        try { record.photo = localStorage.getItem(`knightai-photo-${user.uid}`) || ""; }
        catch { record.photo = ""; }
        activeQuestionIndex = Number.isInteger(record.questionIndex)
          ? record.questionIndex : currentResumeIndex(record);
        cloudBaseline = data || {};
        appState.users[user.uid] = record;
        signedInUser = user;
        signInForm.reset();
        if (browserOnly) await saveState();
        else syncStatus("Account progress loaded.");
        if (memberPages.has(aliases[requested] || requested) && record.profile.businessName && location.hash.slice(1) === requested) {
          showView(requested, false);
        } else if (document.getElementById("authView").classList.contains("active")) {
          showView(record.completed ? "dashboard" : record.profile.businessName ? "assessment" : "profile");
        } else {
          updateNavigation();
        }
      } catch (error) {
        if (check !== authCheck) return;
        try { await firebaseAuth.signOut(auth); }
        catch { /* The sign-in form can retry after a connection failure. */ }
        showView("auth");
        syncStatus("");
        authError(error.code === "permission-denied"
          ? "KnightAI couldn’t access your saved progress. The site administrator should check the published Firestore rules for knightAIProgress."
          : "Couldn't open your saved progress. Check your connection and try signing in again.");
      } finally {
        if (check === authCheck) {
          finishStartup();
          loadingAccount = false;
          updateGoogleButton();
        }
      }
    });
  } catch (error) {
    finishStartup();
    console.error("KnightAI could not initialize Firebase.", error);
    connectionStatus.textContent = "Google sign-in is unavailable. Check your connection and reload the page to try again.";
  }
}
