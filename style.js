/*
    By Stacy :
  ______                       _                    _          _             
 / _____) _                   ( )                  | |        (_)  _         
( (____ _| |_ _____  ____ _   |/ ___    _ _ _ _____| |__   ___ _ _| |_ _____ 
 \____ (_   _|____ |/ ___) | | |/___)  | | | | ___ |  _ \ /___) (_   _) ___ |
 _____) )| |_/ ___ ( (___| |_| |___ |  | | | | ____| |_) )___ | | | |_| ____|
(______/  \__)_____|\____)\__  (___/    \___/|_____)____/(___/|_|  \__)_____)
                         (____/                                              
                                             
    Date: 05 December 2025
*/
let tap = 0.0;
let tapValue = 1.0;
//________________________________Score
let score = 0.0;
function onTap() {
    score += tapValue;
    tap += 1;
    console.log("Tapped " + tap + " times." + " Current Score: " + score);
    document.getElementById("score").innerHTML = score;
}
function bonusTap() {
    tapValue = tapValue * 1.1;
}