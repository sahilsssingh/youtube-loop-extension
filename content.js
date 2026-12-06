const overshoots = []; 

let vid = null;
let moviePlayer = null;
let timerId = null;
let startTime = null;
let endTime = null;

let currentCheck = null;

function createPanel(){
  vid = document.querySelector("video");
  moviePlayer = document.querySelector("#movie_player");

  if (vid === null || moviePlayer === null){
    return
  }

  if (moviePlayer.querySelector(".ytLoop-panel")){
    return
  }

  const buttonContainer = document.createElement("div");
  buttonContainer.className = "ytLoop-panel";
  buttonContainer.style.display = "flex";
  buttonContainer.style.gap = "1px";
  buttonContainer.style.position = "absolute";
  buttonContainer.style.left = "15px";
  buttonContainer.style.bottom = "80px";
  buttonContainer.style.zIndex = "9999";
  moviePlayer.append(buttonContainer);

  makeButton("A", () => {startTime = vid.currentTime}, buttonContainer, "Set Starting Time")
  makeButton("B", () => {endTime = vid.currentTime}, buttonContainer, "Set Ending Time")

  const loopsInput = document.createElement("input");
  loopsInput.type = "number";
  loopsInput.min = "1";
  loopsInput.placeholder = "∞";
  loopsInput.title = "Enter Number of Loops";
  buttonContainer.append(loopsInput);

  loopsInput.addEventListener("keydown", (event) => {event.stopPropagation()});

  makeButton("Loop", () => {const count = loopsInput.value === "" ? Infinity :  Number(loopsInput.value);
    startLoop(startTime, endTime, count);
    }, buttonContainer, "Start Looping")
  makeButton("Stop", () => {stopLoop()}, buttonContainer, "Stop Looping")
}

function makeButton(label, onClick, buttonContainer, toolTip){
  const btn = document.createElement("button");
  btn.textContent = label;
  btn.title = toolTip;
  btn.addEventListener("click", onClick);
  buttonContainer.append(btn);
}

function startLoop(A, B, N) {
  
  if (A === null || B === null){
    alert("Put start and end time before playing");
    return
  }

  if (A >= B){
    alert("End time must be after start time");
    return
  }

  if (N !== Infinity && (!Number.isInteger(N) || N < 1)){
    alert("Enter a valid number of loops");
    return
  }

  stopLoop();
  vid.currentTime = A;

  currentCheck = () => {
    if (moviePlayer.classList.contains("ad-showing")){
      return
    }
    if (vid.currentTime >= B) {
      N--;
      if (N > 0) {
        overshoots.push(vid.currentTime - B);
        if (overshoots.length === 50){
          let total = 0;
          for (const num of overshoots){
            total += num;
          }
          const average = total / overshoots.length;
          const max = Math.max(...overshoots);
          console.log(`average ms: ${average * 1000}, max ms: ${max * 1000}`);
        }

        vid.currentTime = A;
      } else {
        stopLoop();
      }
    }
  }
  vid.addEventListener("timeupdate", currentCheck);
}

function stopLoop() {
  vid?.removeEventListener("timeupdate", currentCheck);
}

function onNavigation(){
  stopLoop();
  startTime = null;
  endTime = null;
  createPanel();
}

document.addEventListener("yt-navigate-finish", onNavigation);

const style = document.createElement("style");
style.textContent = `
.ytLoop-panel {
transition : opacity 0.2s;
background-color : rgba(0, 0, 0, 0.3);
border-radius : 999px;
padding : 5px 5px;
}

.ytLoop-panel button {
background-color: transparent;
color: #ffffff;
border-radius : 999px;
border: none;
padding: 6px 12px;
font-family: "Roboto", Arial, sans-serif;
font-size: 13px;
font-weight: 500;
}

.ytLoop-panel button:hover {
cursor : pointer;
background-color: rgba(255, 255, 255, 0.15);

}

.ytLoop-panel input {
  width: 40px;
  background-color: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  border: none;
  border-radius: 18px;
  padding: 6px 10px;
  font-size: 13px;
  margin-inline: 3px;
}

#movie_player.ytp-autohide .ytLoop-panel {
opacity : 0;
pointer-events : none;
}

#movie_player.ad-showing .ytLoop-panel, #movie_player.ytp-player-minimized .ytLoop-panel {
opacity : 0;
pointer-events : none;
}

#movie_player.ytp-autohide .ytLoop-panel:has(input:focus) {
opacity : 1;
pointer-events : auto;
}
`;
document.head.append(style);