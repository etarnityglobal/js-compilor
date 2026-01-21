    // Initialize CodeMirror Editor
    const editor = CodeMirror.fromTextArea(document.getElementById("code-editor"), {
        lineNumbers: true,
        mode: "javascript",
        theme: "dracula",
        autoCloseBrackets: true,
        matchBrackets: true,
        lineWrapping: true,
        placeholder: "// আপনার JavaScript কোড এখানে লিখুন...\n// Write your JavaScript code here...",
        viewportMargin: Infinity,
        extraKeys: {
            "Ctrl-Enter": runCode,
            "Cmd-Enter": runCode
        }
    });
    
    // Start with completely empty editor (only placeholder)
    editor.setValue("");
    
    // Terminal elements
    const terminal = document.getElementById('terminal');
    const outputDiv = document.getElementById('output');
    const emptyTerminal = document.getElementById('empty-terminal');
    
    // Check if mobile device
    function isMobile() {
        return window.innerWidth <= 768;
    }
    
    // Auto-run feature
    let autoRunEnabled = false;
    let autoRunTimeout = null;
    
    // Store original console methods
    const originalConsole = {
        log: console.log,
        error: console.error,
        warn: console.warn,
        info: console.info
    };
    
    // Override console methods to show in our terminal
    console.log = function(...args) {
        outputToTerminal(args, 'success');
        originalConsole.log.apply(console, args);
    };
    
    console.error = function(...args) {
        outputToTerminal(args, 'error');
        originalConsole.error.apply(console, args);
    };
    
    console.warn = function(...args) {
        outputToTerminal(args, 'warning');
        originalConsole.warn.apply(console, args);
    };
    
    console.info = function(...args) {
        outputToTerminal(args, 'info');
        originalConsole.info.apply(console, args);
    };
    
    // Update line count
    editor.on("change", function() {
        const lineCount = editor.lineCount();
        document.getElementById("line-count").innerHTML = `<i class="fas fa-lines"></i><span>Lines: ${lineCount}</span>`;
        
        // Auto-run if enabled
        if (autoRunEnabled && editor.getValue().trim() !== "") {
            clearTimeout(autoRunTimeout);
            autoRunTimeout = setTimeout(runCode, 1000);
        }
    });
    
    // Initialize line count
    document.getElementById("line-count").innerHTML = `<i class="fas fa-lines"></i><span>Lines: ${editor.lineCount()}</span>`;
    
    // Function to output to terminal
    function outputToTerminal(args, type = 'info') {
        // Hide empty terminal message
        emptyTerminal.classList.add('hidden');
        
        args.forEach(arg => {
            const line = document.createElement('div');
            line.className = `output-line ${type}`;
            
            const prompt = document.createElement('span');
            prompt.className = 'prompt';
            prompt.textContent = '>';
            
            const text = document.createElement('span');
            text.textContent = typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg);
            
            line.appendChild(prompt);
            line.appendChild(text);
            outputDiv.appendChild(line);
        });
        
        // Auto scroll to bottom
        outputDiv.scrollTop = outputDiv.scrollHeight;
    }
    
    // Run code function
    function runCode() {
        // Check if mobile and open terminal if it's closed
        if (isMobile() && !terminal.classList.contains('open')) {
            terminal.classList.add('open');
        }
        
        // Clear previous output
        clearTerminal();
        
        // Hide empty terminal message
        emptyTerminal.classList.add('hidden');
        
        try {
            const code = editor.getValue();
            if (code.trim() === "") {
                outputToTerminal(['No code to execute. Please write some JavaScript code first.'], 'info');
                return;
            }
            
            // Add execution time indicator
            const startTime = performance.now();
            
            // Execute the code
            eval(code);
            
            const endTime = performance.now();
            const executionTime = endTime - startTime;
            
            const timeLine = document.createElement('div');
            timeLine.className = 'output-line info';
            timeLine.innerHTML = `<span class="prompt">✓</span> Code executed successfully in ${executionTime.toFixed(2)} ms`;
            outputDiv.appendChild(timeLine);
            
        } catch (err) {
            const errorLine = document.createElement('div');
            errorLine.className = 'output-line error';
            errorLine.innerHTML = `<span class="prompt">✗</span> Error: ${err.message}`;
            outputDiv.appendChild(errorLine);
            
            if (err.stack) {
                const stackLine = document.createElement('div');
                stackLine.className = 'output-line error';
                stackLine.innerHTML = `<span class="prompt">></span> ${err.stack}`;
                outputDiv.appendChild(stackLine);
            }
        }
        
        // Auto scroll to bottom
        outputDiv.scrollTop = outputDiv.scrollHeight;
    }
    
    // Clear terminal
    function clearTerminal() {
        outputDiv.innerHTML = '';
        emptyTerminal.classList.remove('hidden');
    }
    
    // Close terminal (mobile only)
    function closeTerminal() {
        if (isMobile()) {
            terminal.classList.remove('open');
        }
    }
    
    // Clear editor
    function clearEditor() {
        if (confirm("Are you sure you want to clear the editor? All your code will be lost.")) {
            editor.setValue("");
            clearTerminal();
        }
    }
    
    // Show code examples
    function showExamples() {
        const examples = [
            {
                name: "Hello World",
                code: `console.log("Hello, World!");
console.log("Welcome to JS Pro Compiler!");`
            },
            {
                name: "Simple Calculator",
                code: `function add(a, b) {
    return a + b;
}

function multiply(a, b) {
    return a * b;
}

console.log("5 + 3 =", add(5, 3));
console.log("5 * 3 =", multiply(5, 3));`
            },
            {
                name: "Array Operations",
                code: `const fruits = ["Apple", "Banana", "Mango", "Orange"];
console.log("Fruits:", fruits);
console.log("First fruit:", fruits[0]);
console.log("Number of fruits:", fruits.length);

// Add new fruit
fruits.push("Grapes");
console.log("After adding grapes:", fruits);`
            },
            {
                name: "Loop Example",
                code: `console.log("Counting from 1 to 5:");
for (let i = 1; i <= 5; i++) {
    console.log(i);
}

console.log("\\nEven numbers from 2 to 10:");
let num = 2;
while (num <= 10) {
    console.log(num);
    num += 2;
}`
            }
        ];
        
        let exampleText = "Select an example to load:\n\n";
        examples.forEach((ex, index) => {
            exampleText += `${index + 1}. ${ex.name}\n`;
        });
        
        const choice = prompt(exampleText + "\nEnter example number:");
        const index = parseInt(choice) - 1;
        
        if (index >= 0 && index < examples.length) {
            editor.setValue(examples[index].code);
        }
    }
    
    // Toggle auto-run feature
    function toggleAutoRun() {
        autoRunEnabled = !autoRunEnabled;
        const icon = document.getElementById('auto-run-icon');
        const text = document.getElementById('auto-run-text');
        
        if (autoRunEnabled) {
            icon.style.color = "var(--success-color)";
            icon.className = "fas fa-bolt";
            text.textContent = "Auto Run: On";
            outputToTerminal(['Auto-run enabled. Code will run automatically as you type.'], 'success');
        } else {
            icon.style.color = "";
            icon.className = "fas fa-bolt";
            text.textContent = "Auto Run: Off";
            outputToTerminal(['Auto-run disabled.'], 'info');
        }
    }
    
    // Handle window resize
    window.addEventListener('resize', function() {
        // On desktop, always show terminal
        if (!isMobile()) {
            terminal.classList.add('open');
        } else {
            // On mobile, keep current state
        }
    });
    
    // Initialize based on screen size
    if (!isMobile()) {
        terminal.classList.add('open');
    }