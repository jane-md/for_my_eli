// CUSTOMIZE THE TEXT, QUESTIONS, SONGS, GUIDE NOTES AND LETTER IN THIS FILE / index.html.
// Answers and checked items are saved in this browser's localStorage.
// IMPORTANT: localStorage does not sync between two different phones. Shared live answers need a backend (for example Firebase).

const KEY = "littleUniverseUs_v1";
let data = {}; try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e) {}
function persist(){ localStorage.setItem(KEY, JSON.stringify(data)); }

// PAGE NAVIGATION
const pages = [...document.querySelectorAll(".page")]; let page = 0;
function showPage(n) {
  page = Math.max(0, Math.min(pages.length - 1, n));

  pages.forEach((p, i) => {
    p.classList.toggle("active", i === page);
  });

  document.getElementById("pageNo").innerHTML =
    String(page + 1).padStart(2, "0") + " <i></i> 06";

  document.getElementById("prev").style.opacity =
    page === 0 ? ".35" : "1";

  document.getElementById("next").style.opacity =
    page === pages.length - 1 ? ".35" : "1";

  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.getElementById("prev").onclick=()=>showPage(page-1); document.getElementById("next").onclick=()=>showPage(page+1);
document.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>showPage(+b.dataset.goto));
document.querySelectorAll("[data-planet]").forEach(b=>b.onclick=()=>{const notes={her:"Your orbit: Cancer Sun, Aquarius Moon, Cancer Rising — a soft heart, an independent mind, and layers still waiting to be known.",me:"My orbit: Pisces Sun, Pisces Moon, Sagittarius Rising — lots of feelings, a quiet first impression, and a curious little spirit.",us:"Our orbit: two different inner worlds, meeting through calls, stories, laughter, patience, and all the things still ahead."};document.getElementById("planetNote").textContent=notes[b.dataset.planet];});

// THINGS WE WISH WE COULD DO — edit/add your own ideas here.
const starterWishes = [
"Have a proper date somewhere cozy and unhurried.","Walk around Manila with no strict plan.","Try a new café and rate each other's orders.","Go on a bookstore date and pick a book for each other.","Watch a movie together, then talk about every detail.","Cook something together, even if we make a mess.","Let you choose my outfit for a day.","Get something small to remember our first in-person date.","Go out for dessert after dinner, just because.","Listen to our playlist while sitting beside each other.","Take silly photobooth pictures.","Go grocery shopping and buy snacks for movie night.","Have a slow morning with breakfast and no rush.","Visit a place with a nice view and stay until sunset.","Try a food neither of us has tasted before.","Show each other our favorite childhood snacks.","Browse tattoo designs and talk about what we'd get.","Find a quiet place where we can talk for hours.","Play a game and be ridiculously competitive.","Take a random evening walk and hold hands.","Have a day where we do separate things but share little updates.","Visit an art exhibit or small museum.","Go to a night market and share whatever looks good.","Take turns choosing songs during a long drive.","Have a no-phone meal and just be present.","Let me cook one of your comfort foods for you.","Make a tiny list of places we want to visit someday.","Take pictures of ordinary things that remind us of each other.","Spend a rainy afternoon indoors with snacks and a movie.","Celebrate a small win of yours properly.","Meet each other's favorite people when the time feels right.","Do absolutely nothing together and still enjoy the day."
];
if(!data.wishes) data.wishes=starterWishes.map((text,id)=>({id,text,done:false}));

// TWO MINDS JAR — JANE'S ANSWERS ARE BUILT INTO THE HTML

const questionBank = [
  ...document.querySelectorAll("#questionBank article")
];

const questions = questionBank.map(item => ({
  id: item.dataset.id,
  question: item.dataset.question,
  janeAnswer: item.dataset.janeAnswer
}));

let currentQuestion = null;

data.answers = (data.answers || []);

persist();



function getAnsweredIds() {
  return data.answers.map(answer => {
    if (answer.id) return answer.id;

    // Support answers saved by the previous version
    const oldQuestion = questions.find(
      q => q.question === answer.question
    );

    return oldQuestion ? oldQuestion.id : null;
  }).filter(Boolean);
}

function getUnansweredQuestions() {
  const answered = getAnsweredIds();

  return questions.filter(
    question => !answered.includes(question.id)
  );
}

function updateJarCount() {
  const answered = getAnsweredIds().length;
  const remaining = questions.length - answered;

  document.getElementById("savedCount").textContent =
    answered + " / " + questions.length + " answered";

  document.getElementById("jarHint").textContent =
    remaining + (remaining === 1
      ? " question left."
      : " questions left.");
}

function showQuestion(question) {
  currentQuestion = question;

  document.getElementById("questionText").textContent =
    question.question;

  document.getElementById("janeAnswer").textContent =
    question.janeAnswer;

  document.getElementById("eliAnswer").value = "";
  document.getElementById("saveStatus").textContent = "";

  document.getElementById("questionCard").hidden = false;
  document.getElementById("jarEmpty").hidden = true;
  document.getElementById("jarFinished").hidden = true;
  document.getElementById("shake").hidden = true;
}

function shakeJar() {
  const remaining = getUnansweredQuestions();

  if (!remaining.length) {
    finishJar();
    return;
  }

  const jar = document.getElementById("jarArt");

  jar.classList.remove("shake");
  void jar.offsetWidth;
  jar.classList.add("shake");

  const randomIndex = Math.floor(
    Math.random() * remaining.length
  );

  const selectedQuestion = remaining[randomIndex];

  setTimeout(() => {
    showQuestion(selectedQuestion);
  }, 450);
}

function finishJar() {
  document.getElementById("questionCard").hidden = true;
  document.getElementById("jarEmpty").hidden = true;
  document.getElementById("jarFinished").hidden = false;
  document.getElementById("shake").hidden = true;

  updateJarCount();
}

document.getElementById("shake").onclick = shakeJar;

document.getElementById("saveAnswer").onclick = () => {
  if (!currentQuestion) return;

  const eliAnswer = document
    .getElementById("eliAnswer")
    .value.trim();

  if (!eliAnswer) {
    document.getElementById("saveStatus").textContent =
      "Write your answer first. ♡";
    return;
  }

  data.answers.push({
    id: currentQuestion.id,
    question: currentQuestion.question,
    janeAnswer: currentQuestion.janeAnswer,
    eliAnswer: eliAnswer,
    savedAt: Date.now()
  });

  persist();

  currentQuestion = null;

  document.getElementById("questionCard").hidden = true;
  document.getElementById("jarEmpty").hidden = false;
  document.getElementById("shake").hidden = false;

  document.getElementById("jarEmpty").querySelector("p").textContent =
    "Answer saved! Shake again for another question.";

  renderArchive();
  updateJarCount();

  if (!getUnansweredQuestions().length) {
    document.getElementById("shake").hidden = true;
    document.getElementById("jarEmpty").hidden = true;
    document.getElementById("jarFinished").hidden = false;
  }
};

function renderArchive() {
  const box = document.getElementById("archiveList");

  box.innerHTML = "";

  const answers = data.answers || [];

  [...answers].reverse().forEach(item => {
    const entry = document.createElement("div");
    entry.className = "entry";

    const title = document.createElement("h5");
    title.textContent = item.question;

    const jane = document.createElement("p");
    jane.textContent =
      "JANE: " + (
        item.janeAnswer ||
        questions.find(q => q.id === item.id)?.janeAnswer ||
        "No answer available."
      );

    const eli = document.createElement("p");
    eli.textContent =
      "ELI: " + (
        item.eliAnswer ||
        item.her ||
        "No answer saved."
      );

    entry.append(title, jane, eli);
    box.append(entry);
  });

  if (!answers.length) {
    box.innerHTML =
      "<small>Your answers will appear here once a question is answered.</small>";
  }

  updateJarCount();
}

renderArchive();

if (!getUnansweredQuestions().length) {
  finishJar();
}



// RADIO PLAYER

const tracks = [
  {
    title: "Sunsets with You",
    artist: "Cliff, Yden",
    description: "I think about all the little things I'd love to do with you, even something as simple as watching the sunset. I hope we get to make those memories together soon.",
    image: "song1cover.jpg",
    audioFile: "song1.mp3"
  },
  {
    title: "Star song",
    artist: "Rob Deniel",
    description: "Sometimes I still find it hard to believe that I got to meet someone like you. If I could choose who to spend those quiet nights with, I'd still choose you, baby.",
    image: "song2cover.jpg",
    audioFile: "song2.mp3"
  },
  {
    title: "Nahanap kita",
    artist: "Amiel Sol",
    description: "Out of all the people I could have met that time, somehow I found you. You became someone I look forward to talking to, and I'm really glad our paths crossed again.",
    image: "song3cover.jpg",
    audioFile: "song3.mp3"
  },
   {
    title: "Every kind of way",
    artist: "H.E.R.",
    description: "I want to keep learning how to love you in ways that make you feel appreciated and understood. I don't want you to have to wonder if you are loved.",
    image: "song4cover.jpg",
    audioFile: "song4.mp3"
  },
  {
    title: "Dear",
    artist: "Ben&Ben",
    description: "I know things won't always be easy, but I hope we keep choosing to understand each other through it all. I want you to know that I'm willing to stay and work things out with you.",
    image: "song5cover.jpg",
    audioFile: "song5.mp3"
  },
    {
    title: "In between",
    artist: "Midnightpetals",
    description: "I like where we are right now. There's still so much to learn about each other, and I'm happy we get to take our time.",
    image: "song6cover.jpg",
    audioFile: "song6.mp3"
  },
    {
    title: "Nothing",
    artist: "Bruno Major",
    description: "I don't think we always need big plans or special dates to have a good time together. Even doing the most ordinary things would feel special as long as you're there.",
    image: "song7cover.jpg",
    audioFile: "song7.mp3"
  },
    {
    title: "The greatest enemy",
    artist: "‎I Belong to the Zoo",
    description: "Sometimes my own thoughts make it harder for me to say what I really feel. I'm still learning to let you see that side of me because I don't want my fears to keep me from getting closer to you.",
    image: "song8cover.jpg",
    audioFile: "song8.mp3"
  },
    {
    title: "Someday",
    artist: "The Ridleys",
    description: "I think about the little things we could do when we're finally together, even the ordinary parts of sharing a life. I hope someday we get to look back and realize we made those plans happen.",
    image: "song9cover.jpg",
    audioFile: "song9.mp3"
  },
    {
    title: "‎Minamahal",
    artist: "Earl Augustin, Dana Paulene",
    description: "I hope you never have to question how much you mean to me, my baby. I want to show you through my words and actions that my love for you is something I genuinely stand by.",
    image: "song10cover.jpg",
    audioFile: "song10.mp3"
  }
];

const audio = document.getElementById("audioPlayer");
const playPause = document.getElementById("playPause");
const progressBar = document.getElementById("progressBar");
const currentTimeLabel = document.getElementById("currentTime");
const durationLabel = document.getElementById("duration");

let currentTrack = -1;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return mins + ":" + String(secs).padStart(2, "0");
}

function updatePlayButton() {
  if (audio.paused) {
    playPause.textContent = "▶";
    playPause.setAttribute("aria-label", "Play");
  } else {
    playPause.textContent = "Ⅱ";
    playPause.setAttribute("aria-label", "Pause");
  }
}

function updateProgress() {
  if (!Number.isFinite(audio.duration) || audio.duration === 0) {
    progressBar.value = 0;
    currentTimeLabel.textContent = formatTime(audio.currentTime);
    return;
  }

  const progress = (audio.currentTime / audio.duration) * 100;

  progressBar.value = progress;
  currentTimeLabel.textContent = formatTime(audio.currentTime);
  durationLabel.textContent = formatTime(audio.duration);
}

function renderTracks() {
  const box = document.getElementById("trackList");

  box.innerHTML = "";

  document.getElementById("trackCount").textContent =
    tracks.length + " TRACKS";

  tracks.forEach((track, index) => {
    const row = document.createElement("div");
    row.className = "track";
    row.dataset.index = index;

    const number = document.createElement("span");
    number.className = "num";
    number.textContent = String(index + 1).padStart(2, "0");

    const info = document.createElement("span");

    const title = document.createElement("strong");
    title.textContent = track.title;

    const artist = document.createElement("small");
    artist.textContent = track.artist;

    info.append(title, artist);

    const status = document.createElement("span");
    status.className = "track-status";
    status.textContent = "♪";

    row.append(number, info, status);

    row.addEventListener("click", () => {
      chooseTrack(index);
    });

    box.append(row);
  });
}

function updateSelectedTrack() {
  document.querySelectorAll(".track").forEach((row, index) => {
    const selected = index === currentTrack;

    row.classList.toggle("selected", selected);

    const status = row.querySelector(".track-status");

    if (selected && !audio.paused) {
      status.textContent = "Ⅱ";
    } else if (selected) {
      status.textContent = "▶";
    } else {
      status.textContent = "♪";
    }
  });
}

function chooseTrack(index) {
  const track = tracks[index];

  if (!track) return;

  currentTrack = index;

  document.getElementById("nowTitle").textContent = track.title;
  document.getElementById("nowArtist").textContent = track.artist;
  document.getElementById("songDescription").textContent =
    track.description;

  const cover = document.getElementById("artistCover");

  cover.src = track.image || "images/default-cover.jpg";
  cover.alt = track.title + " artwork";

  audio.pause();
  audio.src = track.audioFile;
  audio.load();

  currentTimeLabel.textContent = "0:00";
  durationLabel.textContent = "0:00";
  progressBar.value = 0;

  audio.play()
    .then(() => {
      updatePlayButton();
      updateSelectedTrack();
    })
    .catch(() => {
      updatePlayButton();
      updateSelectedTrack();
    });

  updateSelectedTrack();
}

playPause.addEventListener("click", () => {
  if (currentTrack === -1) {
    chooseTrack(0);
    return;
  }

  if (audio.paused) {
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
});

document.getElementById("prevTrack").addEventListener("click", () => {
  if (!tracks.length) return;

  const previous =
    currentTrack <= 0 ? tracks.length - 1 : currentTrack - 1;

  chooseTrack(previous);
});

document.getElementById("nextTrack").addEventListener("click", () => {
  if (!tracks.length) return;

  const next =
    currentTrack >= tracks.length - 1 ? 0 : currentTrack + 1;

  chooseTrack(next);
});

audio.addEventListener("play", () => {
  updatePlayButton();
  updateSelectedTrack();
});

audio.addEventListener("pause", () => {
  updatePlayButton();
  updateSelectedTrack();
});

audio.addEventListener("timeupdate", updateProgress);

audio.addEventListener("loadedmetadata", () => {
  durationLabel.textContent = formatTime(audio.duration);
  updateProgress();
});

audio.addEventListener("ended", () => {
  if (currentTrack < tracks.length - 1) {
    chooseTrack(currentTrack + 1);
  } else {
    audio.currentTime = 0;
    updateProgress();
    updatePlayButton();
    updateSelectedTrack();
  }
});

progressBar.addEventListener("input", () => {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime =
      (Number(progressBar.value) / 100) * audio.duration;
  }
});

renderTracks();
updatePlayButton();

// GUIDE NOTES — customize the wording to sound like you.

const guide = [
  [
    "01",
    "I might be shy at first",
    "I know I can be a little quiet at first, especially kapag hindi pa ako completely comfortable po hehe. Sometimes I have things I want to say pero I end up thinking about them too much before actually saying them. I hope you don't mistake that for me not being interested po baby :(( I'm sorry po again. I do want to talk to you. Minsan nauunahan lang talaga ako ng hiya mag ask po HAHAHAHA. But lately po, mas talkative, playful, and makulit na me po hehe mas nagiging comfy na meee."
  ],
  [
    "02",
    "There's a lot going on in my head",
    "I may look calm or nonchalant most of the time, pero honestly, ang dami kong naiisip po HAHAHAHA. I tend to reflect on little things, replay conversations, and sometimes overthink things that probably don't need that much thinking naman. But of course, I'm still learning how to express what's on my mind po instead of keeping everything to myself."
  ],
  [
    "03",
    "I notice the little things",
    "I may not always say it right away, but I notice the little things you do po, baby. The way you tell me about your day, the random stories you share, the times you make an effort to call me, even the smallest details you casually mention po. I like remembering those things because they're part of getting to know you. And honestly, I get happy when I remember something about you and get to bring it up again. It's my little way of showing that I'm listening po."
  ],
  [
    "04",
    "Words mean a lot to me",
    "I'm someone who really appreciates sincere words huhu. I don't need grand speeches or constant reassurance, but hearing what you genuinely think and feel means a lot to me po. Sometimes a simple message can stay with me for the whole day eh HAHAHAHA kikiligin na ko buong araw eh. I also love giving compliments and telling you how much I appreciate you, not because I expect you to say the same thing back po, but because I want you to know when something about you makes me happy. So please don't be shy to tell me what's on your mind too po, okay?"
  ],
  [
    "05",
    "I can be a little sentimental",
    "I think I attach feelings to simple things. A random conversation, a song, a certain time of the day, or even something funny you said can remind me of you. I like keeping little memories, even the ones that might seem ordinary to other people. Maybe that's why I enjoy our calls and random conversations so much. It's not always about doing something special. Sometimes, just having you there and hearing you talk is already enough to make my day better."
  ],
  [
    "06",
    "I'm still figuring things out",
    "I won't pretend that I already have everything figured out. I'm still starting my career, working on my goals, and trying to build a life rin that I can be proud of. There are times when I get frustrated because I'm not yet where I want to be, and sometimes I become too hard on myself because of that. But I do have things I want to achieve, and I'm trying to take steps toward them."
  ],
  [
    "07",
    "I want to know you beyond the usual updates",
    "Of course, I love hearing about your day and the random things happening around you. But I also want to know what's going on in your head po, what makes you happy, what worries you, what you believe in, and even the things you find difficult to explain. I don't expect you to tell me everything all at once. I just want us to keep being curious about each other po. And I hope you get to know those parts of me too, even the ones I don't always know how to share."
  ],
  [
    "08",
    "I want us to have our own lives too",
    "Una pa lang baby, palagi ko na pong nasasabi 'to. I love spending time with you, but I also believe that we should still have room for ourselves po. I want you to enjoy your own hobbies, spend time with your friends, focus on work, and do the things that make you happy rin. I want the same for myself too po. I don't want either of us to feel like we have to be available every second just to prove that we care. I'd rather have us choose to make time for each other while still growing as our own people. I think that's a nice thing to build together po, right?"
  ],
  [
    "09",
    "I'm serious about the things I care about",
    "I can be playful, makulit, and sometimes puro jokes lang po, but when it comes to the people and things that matter to me, I take them seriously syempre. I value honesty, consistency, and meeting each other halfway. I don't expect us to get everything right all the time, but I hope we can talk about things when something feels off instead of just assuming po (coming from me eh noh HAHAHAHA). But I really want us to understand each other po, even when we don't see things the same way. I'm willing to listen, explain myself, and learn along the way, baby."
  ],
  [
    "10",
    "I look forward to the simple things with you",
    "I have a lot of things I'd love to experience with you someday. Of course, I think about our first proper date, walking around somewhere together, trying food, taking silly pictures, and finally getting to do the things we usually just talk about. But more than those plans, I look forward to the ordinary moments too. Maybe eating together, hearing about your day while we're doing our own things, or simply sitting beside each other without having to think of what to say po. I don't need every moment to be special naman. I just want to experience those little things with you, when we finally get the chance po."
  ]  
];
guide.forEach(([num,title,body])=>{const card=document.createElement("article");card.className="guide-card";const n=document.createElement("span");n.textContent=num;const h=document.createElement("h3");h.textContent=title;const p=document.createElement("p");p.textContent=body;card.append(n,h,p);document.getElementById("guideGrid").append(card);});
// Edit the personal journal message directly inside index.html, in the #journalText section.
