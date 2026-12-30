
console.log("Program Started");

// 1. Synchronous code
console.log("1. Synchronous Code");

// 2. setTimeout
setTimeout(() => {
    console.log("2. setTimeout executed");
}, 0);

// 3. setImmediate
setImmediate(() => {
    console.log("3. setImmediate executed");
});

// 4. process.nextTick
process.nextTick(() => {
    console.log("4. process.nextTick executed");
});

console.log("Program Ended");
