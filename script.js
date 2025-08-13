let puzzle = [];
let solution = [];
let timerInterval;
let secondsElapsed = 0;

// Generate empty 9x9 grid
function emptyGrid() {
    return Array.from({length:9}, ()=>Array(9).fill(0));
}

// Utility to shuffle array
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Check if num is valid in row, col, box
function isSafe(grid,row,col,num){
    for(let x=0;x<9;x++){
        if(grid[row][x]===num || grid[x][col]===num) return false;
    }
    let startRow=row-row%3, startCol=col-col%3;
    for(let i=0;i<3;i++){
        for(let j=0;j<3;j++){
            if(grid[startRow+i][startCol+j]===num) return false;
        }
    }
    return true;
}

// Sudoku solver (backtracking)
function solveSudoku(grid){
    for(let row=0;row<9;row++){
        for(let col=0;col<9;col++){
            if(grid[row][col]===0){
                for(let num=1;num<=9;num++){
                    if(isSafe(grid,row,col,num)){
                        grid[row][col]=num;
                        if(solveSudoku(grid)) return true;
                        grid[row][col]=0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

// Generate puzzle based on difficulty
function generatePuzzle(difficulty){
    let grid=emptyGrid();
    // Fill diagonal boxes first
    for(let k=0;k<9;k+=3){
        let nums=shuffle([1,2,3,4,5,6,7,8,9]);
        for(let i=0;i<3;i++){
            for(let j=0;j<3;j++){
                grid[k+i][k+j]=nums[i*3+j];
            }
        }
    }
    // Solve fully
    solveSudoku(grid);
    solution=JSON.parse(JSON.stringify(grid));
    // Remove numbers based on difficulty
    let removeCount = difficulty==='easy'?35:difficulty==='medium'?45:55;
    while(removeCount>0){
        let i=Math.floor(Math.random()*9);
        let j=Math.floor(Math.random()*9);
        if(grid[i][j]!==0){
            grid[i][j]=0;
            removeCount--;
        }
    }
    puzzle=JSON.parse(JSON.stringify(grid));
}

// Create HTML board
function createBoard(){
    let container=document.getElementById("sudoku-container");
    container.innerHTML="";
    for(let row=0;row<9;row++){
        for(let col=0;col<9;col++){
            let input=document.createElement("input");
            input.type="number";
            input.min=1;
            input.max=9;
            if(puzzle[row][col]!==0){
                input.value=puzzle[row][col];
                input.disabled=true;
            }
            input.addEventListener("input",saveGame);
            container.appendChild(input);
        }
    }
}

// Timer
function startTimer(){
    clearInterval(timerInterval);
    timerInterval=setInterval(()=>{
        secondsElapsed++;
        let minutes=String(Math.floor(secondsElapsed/60)).padStart(2,'0');
        let seconds=String(secondsElapsed%60).padStart(2,'0');
        document.getElementById("timer").textContent=`Time: ${minutes}:${seconds}`;
    },1000);
}

// Check solution
function checkSolution(){
    let inputs=document.querySelectorAll("#sudoku-container input");
    let isCorrect=true;
    inputs.forEach((input,index)=>{
        let row=Math.floor(index/9);
        let col=index%9;
        let val=parseInt(input.value)||0;
        if(val!==solution[row][col]){
            isCorrect=false;
            input.style.backgroundColor="#f8d7da";
        }else if(!input.disabled){
            input.style.backgroundColor="#d4edda";
        }
    });
    document.getElementById("message").textContent=isCorrect?"🎉 Congratulations! Sudoku Solved!":"❌ Some numbers are wrong. Try again!";
}

// Reset board to original puzzle
function resetBoard(){
    createBoard();
    document.getElementById("message").textContent="";
}

// New game
function startNewGame(){
    let diff=document.getElementById("difficulty").value;
    generatePuzzle(diff);
    secondsElapsed=0;
    createBoard();
    startTimer();
    saveGame();
}

// Give a hint
function giveHint(){
    let inputs=document.querySelectorAll("#sudoku-container input");
    for(let i=0;i<81;i++){
        if(inputs[i].value===""){
            let row=Math.floor(i/9);
            let col=i%9;
            inputs[i].value=solution[row][col];
            inputs[i].style.backgroundColor="#fff3cd";
            saveGame();
            break;
        }
    }
}

// Save game
function saveGame(){
    let inputs=document.querySelectorAll("#sudoku-container input");
    let currentState=[];
    inputs.forEach(input=>currentState.push(input.value||0));
    localStorage.setItem("sudokuGame",JSON.stringify({
        puzzle,solution,secondsElapsed,currentState
    }));
}

// Load game
function loadGame(){
    let saved=localStorage.getItem("sudokuGame");
    if(saved){
        let data=JSON.parse(saved);
        puzzle=data.puzzle;
        solution=data.solution;
        secondsElapsed=data.secondsElapsed;
        createBoard();
        let inputs=document.querySelectorAll("#sudoku-container input");
        data.currentState.forEach((val,i)=>{
            if(val!=0) inputs[i].value=val;
        });
        startTimer();
    }else{
        startNewGame();
    }
}

loadGame();
