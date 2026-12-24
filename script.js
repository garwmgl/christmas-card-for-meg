

// CHRISTMAS WEBSITE x.x


const snowContainer = document.getElementById("snow-container");

const envelope = document.getElementById("envelope");
const letter = document.getElementById("letter");
const closeLetter = document.getElementById("closeLetter");

const leftHand = document.getElementById("leftHand");
const rightHand = document.getElementById("rightHand");

const homeSound = document.getElementById("homeSound");
const instrumentalSound = document.getElementById("instrumentalSound");

const voiceRecording = document.getElementById("voiceRecording");
const voiceButton = document.getElementById("voiceButton");

const singingReplayButton = document.getElementById("singingReplayButton");

const surpriseButton = document.getElementById("surpriseButton");
const letterSignature = document.getElementById("letterSignature");

const snowButton = document.getElementById("snowButton");



// volume and stuff


const SINGING_START = 56;
const INSTRUMENTAL_FADE_END = 100;
const HOMEPAGE_STOP = 105;

const VOICE_VOLUME = 0.35;
const INSTRUMENTAL_START_VOLUME = 0.015;
const INSTRUMENTAL_SINGING_VOLUME = 0.04;

let audioMode = "homepage";
let backgroundShouldResume = false;
let letterIsOpen = false;
let audioHasStarted = false;
let instrumentalTimer = null;


// Set volumes
homeSound.volume = VOICE_VOLUME;
instrumentalSound.volume = INSTRUMENTAL_START_VOLUME;
voiceRecording.volume = VOICE_VOLUME;



// INSTRUMENTAL VOLUME CONTROL


function updateInstrumentalVolume() {
  const currentTime = homeSound.currentTime;

  if (audioMode === "homepage") {

    // 0:00 to 0:56 = 1.5%
    if (currentTime < SINGING_START) {
      instrumentalSound.volume = INSTRUMENTAL_START_VOLUME;
    }

    // Fade from 1.5% to 4% between 0:56 and 1:00
    else if (currentTime < 60) {
      const progress = (currentTime - 56) / 2;

      instrumentalSound.volume =
        INSTRUMENTAL_START_VOLUME +
        (INSTRUMENTAL_SINGING_VOLUME - INSTRUMENTAL_START_VOLUME) * progress;
    }

    // 1:00 to 1:38 = 4%
    else if (currentTime < 98) {
      instrumentalSound.volume = INSTRUMENTAL_SINGING_VOLUME;
    }

    // Fade from 4% to 0% between 1:38 and 1:40
    else if (currentTime < 100) {
      const progress = (currentTime - 98) / 2;

      instrumentalSound.volume =
        INSTRUMENTAL_SINGING_VOLUME * (1 - progress);
    }

    // Stop instrumental at 1:40
    else {
      stopInstrumental();
    }

  } else if (audioMode === "replay") {

    // Replay starts at 0:56 with instrumental at 4%
    if (currentTime < 98) {
      instrumentalSound.volume = INSTRUMENTAL_SINGING_VOLUME;
    }

    // Fade from 4% to 0% between 1:38 and 1:40
    else if (currentTime < 100) {
      const progress = (currentTime - 98) / 2;

      instrumentalSound.volume =
        INSTRUMENTAL_SINGING_VOLUME * (1 - progress);
    }

    // Stop replay instrumental at 1:40
    else {
      stopInstrumental();
    }
  }
}



// STOP INSTRUMENTAL


function stopInstrumental() {
  instrumentalSound.pause();
  instrumentalSound.currentTime = 0;

  if (instrumentalTimer) {
    clearInterval(instrumentalTimer);
    instrumentalTimer = null;
  }
}



// START BOTH HOMEPAGE RECORDINGS


async function startHomepageExperience() {
  if (letterIsOpen) return;

  audioMode = "homepage";

  homeSound.currentTime = 0;
  instrumentalSound.currentTime = 0;

  homeSound.volume = VOICE_VOLUME;
  instrumentalSound.volume = INSTRUMENTAL_START_VOLUME;

  try {
    await Promise.all([
      homeSound.play(),
      instrumentalSound.play()
    ]);

    audioHasStarted = true;
    startInstrumentalTimer();

  } catch (error) {
    // The browser may block autoplay.
    // The first user interaction will try again.
    homeSound.pause();
    instrumentalSound.pause();

    audioHasStarted = false;
  }
}



// REPLAY SINGING WITH INSTRUMENTAL


async function replaySinging() {
  if (letterIsOpen) return;

  homeSound.pause();
  instrumentalSound.pause();

  if (instrumentalTimer) {
    clearInterval(instrumentalTimer);
    instrumentalTimer = null;
  }

  audioMode = "replay";

  // Both recordings jump to 0:56
  homeSound.currentTime = SINGING_START;
  instrumentalSound.currentTime = SINGING_START;

  homeSound.volume = VOICE_VOLUME;
  instrumentalSound.volume = INSTRUMENTAL_SINGING_VOLUME;

  try {
    await Promise.all([
      homeSound.play(),
      instrumentalSound.play()
    ]);

    audioHasStarted = true;
    startInstrumentalTimer();

  } catch (error) {
    console.log("Audio playback could not start:", error);
  }
}



// KEEP INSTRUMENTAL TIMING SYNCHRONISED


function startInstrumentalTimer() {
  if (instrumentalTimer) {
    clearInterval(instrumentalTimer);
  }

  instrumentalTimer = setInterval(() => {

    if (homeSound.paused || letterIsOpen) {
      return;
    }

    // Keep both recordings synchronised
    const difference = Math.abs(
      instrumentalSound.currentTime - homeSound.currentTime
    );

    if (difference > 0.35 && !instrumentalSound.paused) {
      instrumentalSound.currentTime = homeSound.currentTime;
    }

    updateInstrumentalVolume();

    // Homepage instrumental stops at 1:40
    if (
      audioMode === "homepage" &&
      homeSound.currentTime >= 100
    ) {
      stopInstrumental();
    }

    // Replay instrumental stops at 1:40
    if (
      audioMode === "replay" &&
      homeSound.currentTime >= INSTRUMENTAL_FADE_END
    ) {
      stopInstrumental();
    }

    // Homepage voice recording ends naturally.
    if (homeSound.ended) {
      stopInstrumental();
    }

  }, 100);
}



// HOMEPAGE AUDIO


window.addEventListener("load", () => {

  startHomepageExperience();

  // Play the two hand videos
  [leftHand, rightHand].forEach(video => {

    video.currentTime = 0;

    const playVideo = video.play();

    if (playVideo !== undefined) {
      playVideo.catch(() => {
        console.log("Video autoplay was blocked.");
      });
    }

    video.addEventListener("timeupdate", () => {
      if (video.currentTime >= 4) {
        video.pause();
      }
    });

  });

});


// Fallback if the browser blocks audio autoplay
document.addEventListener("pointerdown", () => {

  if (
    !audioHasStarted &&
    !letterIsOpen
  ) {
    startHomepageExperience();
  }

}, { once: true });



// SINGING REPLAY BUTTON


singingReplayButton.addEventListener("click", () => {
  replaySinging();
});



// SNOWFLAKESSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS


function createSnowflake() {

  const snowflake = document.createElement("div");

  snowflake.classList.add("snowflake");

  snowflake.innerHTML = "❄";

  snowflake.style.left = Math.random() * 100 + "vw";

  snowflake.style.fontSize =
    (Math.random() * 15 + 10) + "px";

  snowflake.style.animationDuration =
    (Math.random() * 5 + 7) + "s";

  snowflake.style.opacity =
    Math.random() * 0.5 + 0.4;

  snowContainer.appendChild(snowflake);

  setTimeout(() => {
    snowflake.remove();
  }, 13000);
}


// Initial snowfall
setInterval(createSnowflake, 350);


// Extra snowfall button IF SHE WANTS MORE
snowButton.addEventListener("click", () => {

  for (let i = 0; i < 100; i++) {
    setTimeout(createSnowflake, i * 30);
  }

});



// OPEN CHRISTMAS LETTER FOR HERRRR


function openLetter() {

  letter.classList.add("open");
  letter.setAttribute("aria-hidden", "false");

  letterIsOpen = true;

  // Remember whether background audio was playing
  backgroundShouldResume =
    !homeSound.paused;

  homeSound.pause();
  instrumentalSound.pause();

  if (instrumentalTimer) {
    clearInterval(instrumentalTimer);
    instrumentalTimer = null;
  }

}


// Click envelope
envelope.addEventListener("click", openLetter);


// CLOSE CHRISTMAS LETTER


function closeChristmasLetter() {

  letter.classList.remove("open");
  letter.setAttribute("aria-hidden", "true");

  letterIsOpen = false;

  // Resume background recordings if they were playing
  if (backgroundShouldResume) {
    resumeBackgroundAudio();
  }

  backgroundShouldResume = false;
}


closeLetter.addEventListener(
  "click",
  closeChristmasLetter
);



// LETTER VOICE RECORDING


voiceButton.addEventListener("click", async () => {

  if (voiceRecording.paused) {

    // Pause homepage recordings while reading the letter
    backgroundShouldResume =
      !homeSound.paused || backgroundShouldResume;

    homeSound.pause();
    instrumentalSound.pause();

    if (instrumentalTimer) {
      clearInterval(instrumentalTimer);
      instrumentalTimer = null;
    }

    try {
      await voiceRecording.play();

      voiceButton.textContent =
        "Pause my voice recording ⏸️";

    } catch (error) {
      console.log("Voice recording could not play:", error);
    }

  } else {

    voiceRecording.pause();

    voiceButton.textContent =
      "Press to listen to me read for you 💕";

  }

});


// When letter reading finishes
voiceRecording.addEventListener("ended", () => {

  voiceButton.textContent =
    "Press to listen to me read for you 💕";

});



// RESUME BACKGROUND AUDIO


function resumeBackgroundAudio() {

  if (
    audioMode === "homepage" &&
    homeSound.currentTime >= HOMEPAGE_STOP
  ) {
    return;
  }

  if (
    audioMode === "replay" &&
    homeSound.currentTime >= INSTRUMENTAL_FADE_END
  ) {
    return;
  }

  homeSound.volume = VOICE_VOLUME;
  homeSound.play().catch(() => {});

  if (
    audioMode === "homepage" &&
    homeSound.currentTime < 100
  ) {
    updateInstrumentalVolume();
    instrumentalSound.currentTime = homeSound.currentTime;
    instrumentalSound.play().catch(() => {});
    startInstrumentalTimer();
  }

  if (
    audioMode === "replay" &&
    homeSound.currentTime < INSTRUMENTAL_FADE_END
  ) {
    updateInstrumentalVolume();
    instrumentalSound.currentTime = homeSound.currentTime;
    instrumentalSound.play().catch(() => {});
    startInstrumentalTimer();
  }

}



// SURPRISE SIGNATURE


// Show surprise button after 20 seconds
surpriseButton.style.display = "none";

setTimeout(() => {
  surpriseButton.style.display = "block";
}, 20000);


// Centre signature when clicked
surpriseButton.addEventListener("click", () => {

  letterSignature.classList.add("signature-centre");

});
