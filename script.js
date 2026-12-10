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

const scale = (labels) => labels.map((label, index) => ({ value: String(index + 1), label: `${index + 1} — ${label}` }));
const frequencyOptions = scale(["Rarely", "Occasionally", "Weekly", "Daily", "Multiple times per day"]);
const amountOptions = scale(["Very little", "A little", "A moderate amount", "A lot", "A very large amount"]);

const generalQuestions = [
  { id: "industry", number: 1, title: "What industry best describes your business?", type: "single", options: Object.entries(industryNames).map(([value, label]) => ({ value, label })) },
  { id: "employees", number: 2, title: "How many employees does your business have?", type: "single", options: ["1–5", "6–20", "21–50", "51–100"].map((label, index) => ({ value: ["1-5", "6-20", "21-50", "51-100"][index], label })) },
  { id: "digitalTools", number: 3, title: "How would you describe your current use of digital tools?", type: "single", options: scale(["Very limited", "Somewhat limited", "Moderate", "Extensive", "Highly integrated"]) },
  { id: "processes", number: 4, title: "How standardized are your business processes?", type: "single", options: scale(["Most employees do tasks differently", "A few processes are standardized", "Important processes are generally consistent", "Most processes are standardized", "Processes are clearly documented and consistently followed"]) },
  { id: "repetitiveWork", number: 5, title: "How much of your employees' work involves repetitive tasks?", type: "single", options: scale(["Very little", "A small amount", "A moderate amount", "A large amount", "A very large amount"]) },
  { id: "taskFrequency", number: 6, title: "How often do employees perform the same or similar tasks?", type: "single", options: frequencyOptions },
  { id: "information", number: 7, title: "How organized is the information your business uses?", type: "single", options: scale(["Very difficult to organize or access", "Somewhat disorganized", "Moderately organized", "Well organized", "Highly organized and easy to access"]) },
  { id: "techComfort", number: 8, title: "How comfortable are employees with using new technology?", type: "single", options: scale(["Not comfortable", "Slightly comfortable", "Somewhat comfortable", "Very comfortable", "Extremely comfortable"]) },
  { id: "changeWillingness", number: 9, title: "How willing is your business to change an existing workflow if a new technology could improve it?", type: "single", options: scale(["Not willing", "Slightly willing", "Somewhat willing", "Very willing", "Extremely willing"]) },
  { id: "testWillingness", number: 10, title: "How likely would your business be to test an AI solution within the next 30 days?", type: "single", options: scale(["Very unlikely", "Unlikely", "Unsure", "Likely", "Very likely"]) },
  { id: "timeConsuming", number: 11, title: "What is the most time-consuming task in your business?", type: "text", placeholder: "Describe the task..." },
  { id: "mostRepeated", number: 12, title: "What task do you or your employees repeat most often?", type: "text", placeholder: "For example, answering common customer questions" },
  { id: "lessTime", number: 13, title: "What task would you most like to spend less time doing?", type: "text", placeholder: "Describe the task..." },
  { id: "currentMethod", number: 14, title: "Briefly describe how you currently complete that task.", type: "text", placeholder: "What tools and steps do you use now?", multiline: true }
];

const industryQuestionSets = {
  professional: [
    { id: "activities", number: 15, title: "Which activities take up the most time?", type: "multi", options: industryActivities.professional },
    { id: "similarWork", number: 16, title: "How much of your client-related work involves creating similar documents, emails, or reports?", type: "single", options: scale(["Very little", "A little", "A moderate amount", "A lot", "A very large amount"]) },
    { id: "researchFrequency", number: 17, title: "How often do employees need to research or summarize information for clients?", type: "single", options: frequencyOptions },
    { id: "desiredImprovement", number: 18, title: "What type of client work would you most like to make faster or easier?", type: "text" },
    { id: "requiredInformation", number: 19, title: "What information do employees usually need to gather before completing that task?", type: "text", multiline: true }
  ],
  realestate: [
    { id: "activities", number: 15, title: "Which activities take up the most time?", type: "multi", options: industryActivities.realestate },
    { id: "similarWork", number: 16, title: "How often do you send similar messages or follow-ups to clients?", type: "single", options: frequencyOptions },
    { id: "researchFrequency", number: 17, title: "How much time do you spend researching properties or market information?", type: "single", options: amountOptions },
    { id: "desiredImprovement", number: 18, title: "What part of the real estate process would you most like to make faster?", type: "text" },
    { id: "requiredInformation", number: 19, title: "What information do you usually need to gather for that process?", type: "text", multiline: true }
  ],
  marketing: [
    { id: "activities", number: 15, title: "Which activities take up the most time?", type: "multi", options: industryActivities.marketing },
    { id: "similarWork", number: 16, title: "How often do you create similar types of content for clients?", type: "single", options: frequencyOptions },
    { id: "researchFrequency", number: 17, title: "How much time is spent researching topics, audiences, competitors, or trends?", type: "single", options: amountOptions },
    { id: "desiredImprovement", number: 18, title: "What part of your creative or marketing workflow would you most like to make faster?", type: "text" },
    { id: "requiredInformation", number: 19, title: "What information or materials do you usually need before starting that task?", type: "text", multiline: true }
  ]
};

const closingQuestions = [
  { id: "aiExperience", number: 20, title: "How is your business currently using AI?", type: "single", options: scale(["We don't use AI", "Employees occasionally experiment with AI", "We regularly use AI for a few tasks", "AI is integrated into several workflows", "AI is an established part of our operations"]) },
  { id: "aiTools", number: 21, title: "What AI tools, if any, does your business currently use?", type: "text", optional: true, placeholder: "Leave blank if none" },
  { id: "aiWish", number: 22, title: "If AI could improve one part of your business, what would you want it to help with?", type: "text", optional: true, placeholder: "Your biggest wish for AI" }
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
  { id: "communication", title: "AI-assisted client communication", keywords: ["communication", "follow-up", "follow up", "email", "client", "customer", "message", "respond"] },
  { id: "research", title: "AI-assisted research and summaries", keywords: ["research", "market", "property", "information", "summar", "review", "competitor", "trend"] },
  { id: "documents", title: "AI-assisted document drafting", keywords: ["document", "report", "presentation", "proposal", "listing", "draft", "paperwork"] },
  { id: "content", title: "AI-assisted content planning", keywords: ["content", "social", "creative", "campaign", "writing", "brainstorm", "editing", "post"] },
  { id: "operations", title: "AI-assisted administrative workflows", keywords: ["data entry", "schedule", "analytics", "organize", "admin", "calendar", "tracking"] }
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
  start.hidden = loggedIn;
  document.querySelectorAll("[data-assessment-start]").forEach(button => {
    button.dataset.view = loggedIn ? "dashboard" : "signup";
    button.textContent = loggedIn ? "Go to my dashboard" : "Start Your Free Assessment";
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
const homeSections = new Set([...document.querySelectorAll("#homeView section[id]")].map(section => section.id));
function showView(requestedView, updateHistory = true) {
  let view = requestedView;
  const section = requestedView === "features" ? "how-it-works" : requestedView;
  const homeSection = homeSections.has(section) ? section : null;
  if (homeSection) view = "home";
  if (["signup", "signin"].includes(view)) view = "auth";
  const protectedViews = ["profile", "assessment", "results", "plan", "workbench", "dashboard", "settings"];
  if (protectedViews.includes(view) && !currentUser()) view = "auth";
  if (![...document.querySelectorAll(".view")].some(element => element.dataset.viewName === view)) view = "home";
  if (["results", "plan", "workbench"].includes(view) && !currentUser()?.completed) view = "assessment";
  document.querySelectorAll(".view").forEach(element => element.classList.toggle("active", element.dataset.viewName === view));
  if (view === "contact") {
    const feed = document.getElementById("instagramFrame");
    feed.src = feed.dataset.src;
  }
  if (view === "profile") renderProfile();
  if (view === "assessment") renderQuestion();
  if (view === "results") renderResults();
  if (view === "plan") renderPlan();
  if (view === "workbench") renderWorkbench();
  if (view === "dashboard") renderDashboard();
  if (view === "settings") renderSettings();
  updateNavigation();
  const hash = homeSection || view;
  if (updateHistory) history.pushState({ view: hash }, "", `#${hash}`);
  document.title = view === "home" ? "KnightAI | Find your next move with AI" : `${view.charAt(0).toUpperCase() + view.slice(1)} | KnightAI`;
  if (homeSection) document.getElementById(homeSection).scrollIntoView({ behavior: "instant" });
  else window.scrollTo({ top: 0, behavior: "instant" });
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
  user.profile = { businessName: document.getElementById("businessName").value.trim(), industry, employees: document.getElementById("employeeCount").value, description: document.getElementById("businessDescription").value.trim() };
  user.answers.industry = industry;
  user.answers.employees = user.profile.employees;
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
  activeQuestionIndex = Math.max(0, Math.min(activeQuestionIndex, questions.length - 1));
  const question = questions[activeQuestionIndex];
  const answer = currentUser().answers[question.id];
  const content = document.getElementById("questionContent");
  content.replaceChildren();
  content.appendChild(makeElement("h2", "", question.title));
  document.getElementById("assessmentCategory").textContent = question.number <= 14 ? "YOUR BUSINESS & WORKFLOW" : question.number <= 19 ? (industryNames[currentUser().answers.industry] || "YOUR INDUSTRY").toUpperCase() : "YOUR AI EXPERIENCE";
  document.getElementById("assessmentHeading").textContent = question.number <= 14 ? "Understand your starting point." : question.number <= 19 ? "Find your biggest opportunities." : "Almost there.";
  document.getElementById("stepCount").textContent = `${activeQuestionIndex + 1} of ${questions.length}`;
  const progress = Math.round(((activeQuestionIndex + 1) / questions.length) * 100);
  document.getElementById("assessmentProgressFill").style.width = `${progress}%`;
  document.getElementById("assessmentProgress").setAttribute("aria-valuenow", progress);
  document.getElementById("assessmentMessage").hidden = true;
  if (question.optional) content.appendChild(makeElement("p", "question-description", "Optional — you can skip this question."));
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
    input.id = "textAnswer"; input.name = "textAnswer"; input.maxLength = 600; input.placeholder = question.placeholder || "Your answer...";
    input.value = answer || "";
    field.appendChild(input); content.appendChild(field);
  }
  document.getElementById("previousQuestion").textContent = activeQuestionIndex === 0 ? "Business profile" : "Back";
  document.getElementById("nextQuestion").textContent = activeQuestionIndex === questions.length - 1 ? "See my results" : "Continue";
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
  if (answer !== undefined) user.answers[question.id] = answer;
  if (question.type === "multi") user.answers.activityOther = document.getElementById("activityOther").value.trim();
  if (question.id === "industry" && answer !== user.profile.industry) {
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
    if (activeQuestionIndex === 0) { saveState(); return showView("profile"); }
    activeQuestionIndex--;
    saveState();
    return renderQuestion();
  }
  if (!collectAnswer()) return;
  if (activeQuestionIndex === currentQuestions().length - 1) {
    currentUser().completed = true;
    saveState();
    return showView("results");
  }
  activeQuestionIndex++;
  saveState();
  renderQuestion();
}

/* Transparent illustrative scoring. All values are 1–5, mapped to 0–100. */
function normalizedAnswer(value) { return Math.max(0, Math.min(100, ((Number(value) || 1) - 1) * 25)); }
function calculateScores(answers) {
  const readiness = Math.round(readinessFactors.reduce((sum, factor) => sum + normalizedAnswer(answers[factor.id]) * factor.weight / 100, 0));
  const opportunityComponents = [
    { score: normalizedAnswer(answers.repetitiveWork), weight: .25 },
    { score: normalizedAnswer(answers.taskFrequency), weight: .25 },
    { score: normalizedAnswer(answers.similarWork), weight: .20 },
    { score: normalizedAnswer(answers.researchFrequency), weight: .10 },
    { score: normalizedAnswer(answers.processes), weight: .10 },
    { score: Math.min(100, (answers.activities?.length || 0) / 3 * 100), weight: .10 }
  ];
  const opportunity = Math.round(opportunityComponents.reduce((sum, component) => sum + component.score * component.weight, 0));
  return { readiness, opportunity };
}
function findOpportunities(answers) {
  const freeText = [answers.timeConsuming, answers.mostRepeated, answers.lessTime, answers.desiredImprovement, answers.aiWish].filter(Boolean).join(" ").toLowerCase();
  const activities = (answers.activities || []).concat(answers.activityOther || "").join(" ").toLowerCase();
  const ranked = opportunityTypes.map((item, order) => {
    const freeTextMatches = item.keywords.filter(keyword => freeText.includes(keyword)).length;
    const activityMatches = item.keywords.filter(keyword => activities.includes(keyword)).length;
    return { ...item, order, relevance: freeTextMatches * 3 + activityMatches * 2 };
  });
  ranked.sort((a, b) => b.relevance - a.relevance || a.order - b.order);
  if (ranked[0].relevance === 0) {
    const fallback = answers.industry === "marketing" ? "content" : "communication";
    ranked.sort((a, b) => Number(b.id === fallback) - Number(a.id === fallback) || a.order - b.order);
  }
  return ranked;
}
function getRecommendation() { return findOpportunities(currentUser().answers)[0]; }
function readinessLabel(score) { return score < 40 ? "Build your foundation" : score < 70 ? "Developing readiness" : "Ready to try a workflow"; }
function opportunityLabel(score) { return score < 40 ? "A focused opportunity" : score < 70 ? "Promising areas to explore" : "Strong potential to investigate"; }
function setText(id, value) { document.getElementById(id).textContent = value; }
function renderResults() {
  const answers = currentUser().answers;
  const { readiness, opportunity } = calculateScores(answers);
  const ranked = findOpportunities(answers);
  setText("resultsSubtitle", `Based on your answers for ${currentUser().profile.businessName || "your business"}.`);
  setText("readinessScore", readiness); setText("opportunityScore", opportunity);
  setText("readinessStatus", readinessLabel(readiness)); setText("opportunityStatus", opportunityLabel(opportunity));
  document.getElementById("readinessRing").style.setProperty("--gauge-progress", readiness);
  document.getElementById("opportunityRing").style.setProperty("--gauge-progress", opportunity);
  setText("readinessExplanation", "How prepared your team may be to adopt new AI-supported workflows.");
  setText("opportunityExplanation", "How strongly your answers suggest repetitive, frequent tasks worth exploring.");
  const factorList = document.getElementById("readinessFactors"); factorList.replaceChildren();
  readinessFactors.forEach(factor => {
    const score = normalizedAnswer(answers[factor.id]);
    const wrapper = makeElement("div");
    const header = makeElement("div", "factor-top");
    header.append(makeElement("span", "", factor.label), makeElement("strong", "", `${score}/100`));
    const track = makeElement("div", "factor-track"); const fill = makeElement("span"); fill.style.width = `${score}%`; track.append(fill);
    wrapper.append(header, track); factorList.append(wrapper);
  });
  const opportunities = document.getElementById("opportunityList"); opportunities.replaceChildren();
  ranked.slice(0, 3).forEach((item, index) => {
    const row = makeElement("div", "recommendation-item");
    row.append(makeElement("span", "", "✦"));
    const text = makeElement("div"); text.append(makeElement("strong", "", item.title), makeElement("small", "", index === 0 ? "Best starting match for your answers" : "Additional workflow to consider"));
    row.append(text); opportunities.append(row);
  });
  setText("resultRecommendation", `Start with ${ranked[0].title.toLowerCase()}.`);
  const processComment = readiness < 40 ? "First, organize the information and steps involved in that task before trying an AI tool." : "Try the recommended workflow with one example and review the result.";
  const task = answers.lessTime || answers.desiredImprovement || answers.mostRepeated || "your selected recurring work";
  setText("resultReason", `You identified “${task}” as work worth improving. ${processComment} Begin with one low-risk example and review every output.`);
}

function renderPlan() {
  const recommendation = getRecommendation();
  const { readiness } = calculateScores(currentUser().answers);
  setText("planHeading", recommendation.title);
  const task = currentUser().answers.lessTime || currentUser().answers.desiredImprovement || "a recurring task";
  setText("planIntroduction", `Use “${task}” as a starting case. This plan is a suggested experiment, not a guarantee of results.`);
  const phases = [
    { name: "Week 1 · Map the task", description: "Write down the inputs, steps, time spent, and what a successful output looks like. Avoid confidential data." },
    { name: "Week 2 · Test your chosen task", description: readiness < 40 ? "Standardize a sample workflow, then test one non-sensitive example in an approved tool." : "Try one non-sensitive example with an approved AI tool and compare it with your current method." },
    { name: "Week 3 · Review and improve", description: "Check accuracy, consistency, privacy, and the time spent reviewing results. Adjust your prompt." },
    { name: "Week 4 · Decide what comes next", description: "Document your findings, ask the team for feedback, and decide whether to continue, adjust, or stop." }
  ];
  const list = document.getElementById("planTimeline"); list.replaceChildren();
  phases.forEach(phase => { const item = makeElement("div", "timeline-item"); item.append(makeElement("span", "", "✦")); const text = makeElement("div"); text.append(makeElement("strong", "", phase.name), makeElement("p", "", phase.description)); item.append(text); list.append(item); });
}
function suggestedPrompt() {
  const answers = currentUser().answers;
  const recommendation = getRecommendation();
  return `You are a careful business assistant supporting ${currentUser().profile.businessName || "my business"} (${industryNames[answers.industry]}).\n\nTask: Help me with ${answers.lessTime || answers.desiredImprovement || answers.mostRepeated || recommendation.title.toLowerCase()}.\n\nCurrent workflow: ${answers.currentMethod || "[Describe how this task is done today]"}\n\nInformation or materials available: ${answers.requiredInformation || "[List approved, non-sensitive inputs]"}\n\nInstructions:\n1. Suggest a clear, practical first draft or process for this task.\n2. Ask clarifying questions if important information is missing.\n3. Do not invent facts, sources, or client details. Mark anything that needs verification.\n4. Present the result in a concise, editable format.\n5. Include a short quality-control checklist for a human reviewer.\n\nDo not process confidential, financial, legal, or personal information unless the tool and workflow are approved for it.`;
}
function renderWorkbench() {
  setText("workbenchTitle", getRecommendation().title);
  setText("workbenchContext", `Use a small sample of ${currentUser().answers.lessTime || "your chosen workflow"} to test whether AI helps. This workbench edits text; it does not run an AI model.`);
  document.getElementById("promptEditor").value = currentUser().savedPrompt || suggestedPrompt();
  document.getElementById("workbenchMessage").hidden = true;
}
async function savePrompt() {
  const prompt = document.getElementById("promptEditor").value.trim();
  if (!prompt) return notify("Write a prompt before saving it.");
  currentUser().savedPrompt = prompt;
  if (!(await saveState())) return;
  setText("workbenchMessage", "Prompt saved to your KnightAI dashboard.");
  document.getElementById("workbenchMessage").hidden = false;
}
function renderDashboard() {
  const user = currentUser();
  setText("dashboardGreeting", `Welcome back${user.profile.businessName ? `, ${user.profile.businessName}` : ""}.`);
  if (user.completed) {
    const scores = calculateScores(user.answers);
    setText("dashboardAssessmentTitle", `Readiness ${scores.readiness}/100 · Opportunity ${scores.opportunity}/100`);
    setText("dashboardAssessmentDescription", "Your assessment is complete. Review results or update your responses anytime.");
    setText("dashboardAssessmentButton", "View results");
    setText("dashboardNextMove", getRecommendation().title);
    setText("dashboardNextMoveDescription", "Your suggested starting workflow is ready to explore.");
  } else {
    setText("dashboardAssessmentTitle", "Your assessment is in progress");
    setText("dashboardAssessmentDescription", "Continue where you left off to unlock your scores and recommendations.");
    setText("dashboardAssessmentButton", "Continue assessment");
    setText("dashboardNextMove", "Discover your next opportunity");
    setText("dashboardNextMoveDescription", "Complete the assessment to see your recommendation.");
  }
  document.getElementById("dashboardPlanButton").disabled = !user.completed;
  const started = Object.keys(user.answers || {}).length > 0;
  const status = user.completed ? "✓ Completed" : started ? "◐ In progress" : "○ Not started";
  setText("assessmentState", status);
  document.querySelector(".dashboard-feature").dataset.status = user.completed ? "complete" : started ? "started" : "new";
  if (user.completed) setText("dashboardAssessmentTitle", "Your results are ready");
  if (!user.completed && !started) {
    setText("dashboardAssessmentTitle", "Find your starting point");
    setText("dashboardAssessmentButton", "Start assessment");
    setText("dashboardAssessmentDescription", "Answer a few questions to get your readiness score and next move.");
  }
  updateDashboardProgress();
  setText("readinessAction", document.getElementById("dashboardAssessmentButton").textContent);
  setText("dashboardPromptStatus", user.savedPrompt ? "You have an editable prompt in your dashboard." : "No prompt saved yet.");
  const checklist = document.getElementById("dashboardChecklist"); checklist.replaceChildren();
  const steps = ["Map your current workflow", "Try one low-risk example", "Review and improve the result", "Evaluate whether to continue"];
  steps.forEach((step, index) => {
    const label = document.createElement("label"); const box = document.createElement("input"); box.type = "checkbox"; box.checked = !!user.checklist[index];
    box.addEventListener("change", () => { user.checklist[index] = box.checked; saveState(); updateDashboardProgress(); });
    label.append(box, makeElement("span", "", step)); checklist.append(label);
  });
}
function updateDashboardProgress() {
  const user = currentUser();
  const readiness = user.completed ? calculateScores(user.answers).readiness : 0;
  const completedTasks = (user.checklist || []).filter(Boolean).length;
  const taskPercentage = Math.round(completedTasks / 4 * 100);
  setText("dashboardReadinessValue", user.completed ? readiness : "—");
  setText("dashboardTaskValue", `${completedTasks} of 4 complete (${taskPercentage}%)`);
  document.getElementById("dashboardReadinessProgress").style.setProperty("--gauge-progress", readiness);
  document.getElementById("dashboardReadinessProgress").setAttribute("aria-valuetext", user.completed ? readiness + " out of 100" : "Not assessed");
  setText("readinessCaption", user.completed ? readinessLabel(readiness) : "Complete the assessment to get your score.");
  document.getElementById("dashboardTaskFill").style.width = `${taskPercentage}%`;
  document.getElementById("dashboardReadinessProgress").setAttribute("aria-valuenow", readiness);
  document.getElementById("dashboardTaskProgress").setAttribute("aria-valuenow", taskPercentage);
}

function renderSettings() {
  const user = currentUser();
  const profile = user.profile || {};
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
    const industryChanged = user.profile.industry && user.profile.industry !== updatedIndustry;
    user.profile = {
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
      user.savedPrompt = "";
      user.checklist = [false, false, false, false];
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
function restartAssessment() {
  if (!confirm("Restart the assessment? Your previous answers, scores, and implementation checklist will be cleared. Your account and business profile will stay.")) return;
  const user = currentUser();
  if (!user.profile.businessName) return showView("profile");
  user.answers = { industry: user.profile.industry, employees: user.profile.employees };
  user.completed = false;
  user.savedPrompt = "";
  user.checklist = [false, false, false, false];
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

const guideTrack = document.getElementById("guideTrack");
function selectedGuide() {
  return Math.round(guideTrack.scrollLeft / (guideTrack.clientWidth || 1));
}
function turnGuide(step) {
  const total = guideTrack.children.length;
  const next = (selectedGuide() + step + total) % total;
  guideTrack.scrollTo({ left: next * guideTrack.clientWidth,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}
document.getElementById("guidePrev").addEventListener("click", () => turnGuide(-1));
document.getElementById("guideNext").addEventListener("click", () => turnGuide(1));
guideTrack.addEventListener("scroll", () => {
  setText("guideCount", (selectedGuide() + 1) + " / " + guideTrack.children.length);
});
document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("contactName").value.trim();
  const subject = document.getElementById("contactSubject").value.trim();
  const message = document.getElementById("contactMessage").value.trim();
  window.location.href = "mailto:knightai2027@gmail.com?subject=" + encodeURIComponent(subject)
    + "&body=" + encodeURIComponent(message + "\n\n" + name);
});



const inkCurve = document.getElementById("inkCurveTemplate");
document.querySelectorAll(".ink-mark, details summary span").forEach(phrase => {
  phrase.append(inkCurve.content.cloneNode(true));
});

/* Wire the page together. */
document.getElementById("themeToggle").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
document.getElementById("profileForm").addEventListener("submit", submitProfile);
document.getElementById("assessmentForm").addEventListener("submit", event => { event.preventDefault(); moveQuestion(1); });
document.getElementById("previousQuestion").addEventListener("click", () => moveQuestion(-1));
document.getElementById("editAnswersButton").addEventListener("click", () => { activeQuestionIndex = 0; showView("assessment"); });
document.getElementById("savePromptButton").addEventListener("click", savePrompt);
document.getElementById("copyPromptButton").addEventListener("click", async () => { try { await navigator.clipboard.writeText(document.getElementById("promptEditor").value); notify("Prompt copied."); } catch { notify("Copy not available here. Select the prompt and copy it manually."); } });
document.getElementById("dashboardAssessmentButton").addEventListener("click", () => showView(currentUser().completed ? "results" : Object.keys(currentUser().profile).length ? "assessment" : "profile"));
document.getElementById("dashboardPlanButton").addEventListener("click", () => showView("plan"));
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
  if (target === "home" || target === "dashboard" || homeSections.has(target) || target === "features") { event.preventDefault(); showView(target); }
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

const folderTabs = [...document.querySelectorAll(".folder-tabs [role=tab]")];
document.getElementById("readinessAction").addEventListener("click", () => {
  document.getElementById("dashboardAssessmentButton").click();
});
function openFolder(activeTab) {
  folderTabs.forEach(tab => {
    const selected = tab === activeTab;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
  });
}
folderTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => openFolder(tab));
  tab.addEventListener("keydown", event => {
    const destinations = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: folderTabs.length - 1 };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = folderTabs[(destinations[event.key] + folderTabs.length) % folderTabs.length];
    openFolder(next);
    next.focus();
  });
});

const tour = document.getElementById("dashboardTour");
const tourSteps = [
  [".dashboard-feature", "Assessment status", "See whether your assessment is not started, in progress, or complete. The main button takes you to the right place."],
  ["#readinessPanel", "AI readiness", "The ring shows your readiness score out of 100 after you complete the assessment."],
  ["#dashboardPlanButton", "Your next move", "Open your 30-day plan once your assessment is complete."],
  ["#dashboardChecklist", "Implementation checklist", "Check off each task as you try your plan. Your progress updates on the dashboard."],
  ["#dashboardPromptStatus", "Saved work", "Open the workbench to edit a starter prompt or return to a saved draft."],
  ["#toolTypes", "AI tool types", "Explore examples for writing, documents, and data."]
];
let tourIndex = 0;

function positionSpotlight() {
  if (!tour.open) return;
  const rect = document.querySelector(tourSteps[tourIndex][0]).getBoundingClientRect();
  tour.style.setProperty("--spot-left", Math.max(0, rect.left - 5) + "px");
  tour.style.setProperty("--spot-top", Math.max(0, rect.top - 5) + "px");
  tour.style.setProperty("--spot-right", Math.min(innerWidth, rect.right + 5) + "px");
  tour.style.setProperty("--spot-bottom", Math.min(innerHeight, rect.bottom + 5) + "px");
  const placeAbove = rect.top + rect.height / 2 > innerHeight / 2;
  tour.style.top = placeAbove ? "1rem" : "auto";
  tour.style.bottom = placeAbove ? "auto" : "1rem";
}

function renderTourStep() {
  const [selector, title, copy] = tourSteps[tourIndex];
  const target = document.querySelector(selector);
  const folder = target.closest(".folder-page");
  if (folder) openFolder(document.getElementById(folder.getAttribute("aria-labelledby")));
  setText("tourCount", (tourIndex + 1) + " / " + tourSteps.length);
  setText("tourHeading", title);
  const heading = document.getElementById("tourHeading");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heading.getAnimations().forEach(animation => animation.cancel());
    heading.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 180 });
  }
  setText("tourCopy", copy);
  setText("tourNext", tourIndex === tourSteps.length - 1 ? "Done" : "Next");
  document.getElementById("tourBack").disabled = tourIndex === 0;
  target.scrollIntoView({ block: "center", behavior: "instant" });
  positionSpotlight();
}
document.getElementById("tourStart").addEventListener("click", () => {
  tourIndex = 0;
  tour.showModal();
  renderTourStep();
  document.getElementById("tourNext").focus({ preventScroll: true });
});
document.getElementById("tourClose").addEventListener("click", () => tour.close());
document.getElementById("tourBack").addEventListener("click", () => {
  tourIndex--;
  renderTourStep();
  if (tourIndex === 0) document.getElementById("tourNext").focus({ preventScroll: true });
});
document.getElementById("tourNext").addEventListener("click", () => {
  if (tourIndex === tourSteps.length - 1) { tour.close(); return; }
  tourIndex++;
  renderTourStep();
});
tour.addEventListener("close", () => document.getElementById("tourStart").focus());
window.addEventListener("resize", positionSpotlight);
window.addEventListener("scroll", positionSpotlight, { passive: true });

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

setTheme(savedTheme());
showView(location.hash.slice(1) || "home", false);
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
        if (["profile", "assessment", "results", "plan", "workbench", "dashboard", "settings"].includes(requested) && record.profile.businessName) {
          showView(requested);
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
          loadingAccount = false;
          updateGoogleButton();
        }
      }
    });
  } catch (error) {
    console.error("KnightAI could not initialize Firebase.", error);
    connectionStatus.textContent = "Google sign-in is unavailable. Check your connection and reload the page to try again.";
  }
}
