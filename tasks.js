const fs = require("fs");

//pick file name from argv[2], fallback to default
const fileName = process.argv[2] || "database.json";
let tasks = [];
/**
 * Starts the application
 * This is the function that is run when the app starts
 *
 * It prints a welcome line, and then a line with "----",
 * then nothing.
 *
 * @param  {string} name the name of the app
 * @returns {void}
 */
function startApp(name) {
  load(); // Add this line
  process.stdin.resume();
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", onDataReceived);
  console.log(`Welcome to ${name}'s application!`);
  console.log("--------------------");
}

/**
 * Decides what to do depending on the data that was received
 * This function receives the input sent by the user.
 *
 * For example, if the user entered
 * ```
 * node tasks.js batata
 * ```
 *
 * The text received would be "batata"
 * This function  then directs to other functions
 *
 * @param  {string} text data typed by the user
 * @returns {void}
 */
function onDataReceived(text) {
  const cleanText = text.replace(/\r?\n/g, "").trim();

  // Split into words - first word is command, rest are arguments
  const words = cleanText.split(" ");
  const command = words[0];
  const args = words.slice(1); // Everything after the first word

  if (command === "quit" || command === "exit") {
    quit();
  } else if (command === "hello") {
    hello(args);
  } else if (command === "help") {
    help();
  } else if (command === "list") {
    list();
  } else if (command === "add") {
    add(args);
  } else if (command === "remove") {
    remove(args);
  } else if (command === "edit") {
    edit(args);
  } else if (command === "check") {
    check(args);
  } else if (command === "uncheck") {
    uncheck(args);
  } else if (command === "save") {
    save();
  } else if (command === "load") {
    load();
  } else {
    unknownCommand(text);
  }
}

/**
 * Shows help information
 * Lists all available commands
 *
 * @returns {void}
 */
function help() {
  console.log("Available commands:");
  console.log("  hello [message] - says hello, optionally with a message");
  console.log("  list - shows all tasks");
  console.log("  add <task> - adds a new task");
  console.log(
    "  remove [number] - removes a task (last one if no number provided)"
  );
  console.log("  edit [number] <new text> - edits a task");
  console.log("  check <number> - marks a task as completed");
  console.log("  uncheck <number> - marks a task as not completed");
  console.log("  help - shows this help message");
  console.log("  quit/exit - exits the application");
}

/**
 * prints "unknown command"
 * This function is supposed to run when all other commands have failed
 *
 * @param  {string} c the text received
 * @returns {void}
 */
function unknownCommand(c) {
  console.log('unknown command: "' + c.trim() + '"');
}

/**
 * Says hello
 *
 * @returns {void}
 */
function hello(args) {
  if (args.length > 0 && args) {
    const message = args.join(" ");
    console.log("hello " + message + "!");
  } else {
    console.log("hello!");
  }
}
/**
 * Lists all tasks with their numbers and status
 *
 * @returns {void}
 */
function list() {
  if (tasks.length === 0) {
    console.log("No tasks found.");
    return;
  }

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    const status = task.done ? "[✓]" : "[ ]";
    console.log(`${i + 1} - ${status} ${task.text}`);
  }
}

/**
 * Adds a new task
 *
 * @param {array} task the task to add
 * @returns {void}
 */
function add(args) {
  if (args.length === 0) {
    console.log("No task provided.");
    return;
  }

  const taskText = args.join(" ");
  tasks.push({ text: taskText, done: false });
  console.log(`Task added: "${taskText}"`);
}

/**
 * Removes a task from the list
 * If no number provided, removes the last task
 *
 * @param {array} args - array containing optional task number
 * @returns {void}
 */
function remove(args) {
  if (tasks.length === 0) {
    console.log("No tasks to remove");
    return;
  }

  if (args.length === 0) {
    // Remove last task
    const removedTask = tasks.pop();
    console.log(`Removed task: "${removedTask.text}"`); // Changed this line
  } else {
    // Remove specific task by number
    const taskNumber = parseInt(args[0]);

    if (isNaN(taskNumber)) {
      console.log("Error: Please enter a valid number");
      return;
    }

    if (taskNumber < 1 || taskNumber > tasks.length) {
      console.log(`Error: Task number must be between 1 and ${tasks.length}`);
      return;
    }

    const removedTask = tasks.splice(taskNumber - 1, 1)[0];
    console.log(`Removed task ${taskNumber}: "${removedTask.text}"`); // Changed this line
  }
}

/**
 * Edits a task in the list
 * if no number provided , edits the last task
 * @param {array} args - array containing optional task number and new task text
 * @returns {void}
 */
function edit(args) {
  if (tasks.length === 0) {
    console.log("No tasks to edit");
    return;
  }

  if (args.length === 0) {
    console.log("Error: Please provide new text for the task");
    return;
  }

  const firstArg = args[0];
  const taskNumber = parseInt(firstArg);

  if (isNaN(taskNumber)) {
    // No number provided, edit last task
    const newText = args.join(" ");
    const oldTask = tasks[tasks.length - 1].text; // Changed this line
    tasks[tasks.length - 1].text = newText; // Changed this line
    console.log(`Task changed from "${oldTask}" to "${newText}"`);
  } else {
    // Number provided, edit specific task
    if (taskNumber < 1 || taskNumber > tasks.length) {
      console.log(`Error: Task number must be between 1 and ${tasks.length}`);
      return;
    }

    if (args.length === 1) {
      console.log("Error: Please provide new text for the task");
      return;
    }

    const newText = args.slice(1).join(" ");
    const oldTask = tasks[taskNumber - 1].text; // Changed this line
    tasks[taskNumber - 1].text = newText; // Changed this line
    console.log(`Task ${taskNumber} changed from "${oldTask}" to "${newText}"`);
  }
}

/**
 * Marks a task as completed
 *
 * @param {array} args - array containing the task number
 * @returns {void}
 */
function check(args) {
  if (tasks.length === 0) {
    console.log("No tasks available to check");
    return;
  }

  if (args.length === 0) {
    console.log("Error: Please specify a task number to check");
    return;
  }

  const taskNumber = parseInt(args[0]);

  if (isNaN(taskNumber)) {
    console.log("Error: Please enter a valid number");
    return;
  }

  if (taskNumber < 1 || taskNumber > tasks.length) {
    console.log(`Error: Task number must be between 1 and ${tasks.length}`);
    return;
  }

  tasks[taskNumber - 1].done = true;
  console.log(`Task ${taskNumber} is marked as completed`);
}

/**
 * Marks a task as not completed
 *
 * @param {array} args - array containing the task number
 * @returns {void}
 */
function uncheck(args) {
  if (tasks.length === 0) {
    console.log("No tasks available to uncheck");
    return;
  }

  if (args.length === 0) {
    console.log("Error: Please specify a task number to uncheck");
    return;
  }

  const taskNumber = parseInt(args[0]);

  if (isNaN(taskNumber)) {
    console.log("Error: Please enter a valid number");
    return;
  }

  if (taskNumber < 1 || taskNumber > tasks.length) {
    console.log(`Error: Task number must be between 1 and ${tasks.length}`);
    return;
  }

  tasks[taskNumber - 1].done = false;
  console.log(`Task ${taskNumber} is marked as not completed`);
}

/**
 * Saves tasks to a JSON file
 *
 * @returns {void}
 */
function save() {
  try {
    const data = JSON.stringify(tasks, null, 2);
    fs.writeFileSync(fileName, data);   // ✅ must use filename here
    console.log(`Tasks saved successfully to ${fileName}`);
  } catch (error) {
    console.log("Error saving tasks:", error.message);
  }
}

/**
 * Loads tasks from a JSON file
 *
 * @returns {void}
 */
function load() {
  try {
    if (fs.existsSync(fileName)) {
      const data = fs.readFileSync(fileName, "utf8");
      tasks = JSON.parse(data);
      console.log(`Loaded ${tasks.length} tasks from ${fileName}`);
    } else {
      console.log(`No saved tasks found, starting fresh with ${fileName}`);
      tasks = [];
    }
  } catch (error) {
    console.log("Error loading tasks:", error.message);
    tasks = [];
  }
}

/**
 * Exits the application
 * Saves tasks before quitting
 *
 * @returns {void}
 */
function quit() {
  console.log("Saving tasks...");
  save(); // Add this line
  console.log("Quitting now, goodbye!");
  process.exit();
}

// The following line starts the application
startApp("majd ghoche");
