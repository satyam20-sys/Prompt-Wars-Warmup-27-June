// App State & Config
const state = {
    theme: 'dark',
    apiKey: localStorage.getItem('gemini_api_key') || '',
    selectedDayType: 'busy',
    selectedEquipment: ['stove', 'oven'],
    currentPlan: null,
    timers: {}, // todoIndex -> intervalId
    audioContext: null
};

// Demo/Fallback Plans Database
const DEMO_PLANS = {
    busy: {
        meals: {
            breakfast: {
                title: "5-Minute Power Berry Oatmeal",
                description: "Quick oats cooked with almond milk, topped with chia seeds, fresh blueberries, and a drizzle of maple syrup.",
                prepTime: 2,
                cookTime: 3,
                ingredients: ["Rolled Oats", "Almond Milk", "Blueberries", "Chia Seeds", "Maple Syrup"]
            },
            lunch: {
                title: "10-Minute Mediterranean Chickpea Salad",
                description: "Canned chickpeas rinsed and tossed with cucumber, cherry tomatoes, olives, feta cheese, and a quick lemon-olive oil dressing.",
                prepTime: 8,
                cookTime: 2,
                ingredients: ["Canned Chickpeas", "Cucumber", "Cherry Tomatoes", "Olives", "Feta Cheese", "Lemon", "Olive Oil"]
            },
            dinner: {
                title: "Sheet Pan Garlic Herb Chicken & Asparagus",
                description: "Boneless chicken breasts cubed, seasoned with garlic powder, thyme, and olive oil, baked alongside fresh asparagus spears.",
                prepTime: 10,
                cookTime: 20,
                ingredients: ["Chicken Breasts (500g)", "Asparagus", "Garlic Powder", "Thyme", "Olive Oil"]
            }
        },
        todos: [
            { text: "Measure oats and pour almond milk; microwave for 3 mins", schedule: "Breakfast Prep", timerMinutes: 3 },
            { text: "Rinse chickpeas and chop vegetables for lunch salad", schedule: "Lunch Prep", timerMinutes: 5 },
            { text: "Preheat oven to 400°F (200°C) and cube chicken", schedule: "Dinner Prep", timerMinutes: 10 },
            { text: "Season chicken & asparagus; roast on sheet pan", schedule: "Dinner Cooking", timerMinutes: 20 }
        ],
        groceryList: [
            { name: "Rolled Oats (1 bag)", price: 3.50 },
            { name: "Almond Milk (1L)", price: 2.20 },
            { name: "Blueberries (1 pint)", price: 4.00 },
            { name: "Chia Seeds (small pack)", price: 3.00 },
            { name: "Canned Chickpeas (2 cans)", price: 2.40 },
            { name: "Cucumber & Tomatoes", price: 3.50 },
            { name: "Feta Cheese (200g)", price: 4.20 },
            { name: "Chicken Breasts (500g)", price: 7.50 },
            { name: "Asparagus (1 bunch)", price: 3.50 }
        ],
        substitutions: [
            { original: "Asparagus", alternative: "Broccoli", reason: "Saves ~$1.50 and widely preferred" },
            { original: "Feta Cheese", alternative: "Tofu", reason: "Vegan substitute or saves budget" },
            { original: "Blueberries", alternative: "Frozen Berries", reason: "Saves ~$2.00, lasts longer" }
        ]
    },
    active: {
        meals: {
            breakfast: {
                title: "Protein Egg scramble & Avocado Toast",
                description: "Whole wheat toast topped with mashed avocado and fluffy scrambled eggs cooked with spinach.",
                prepTime: 5,
                cookTime: 5,
                ingredients: ["Whole Wheat Bread", "Eggs", "Spinach", "Avocado", "Butter"]
            },
            lunch: {
                title: "Quinoa Bowl with Tuna & Sweet Potato",
                description: "Steamed quinoa base with sweet potato cubes, canned tuna, green beans, and honey mustard dressing.",
                prepTime: 10,
                cookTime: 15,
                ingredients: ["Quinoa", "Sweet Potato", "Canned Tuna", "Green Beans", "Honey Mustard"]
            },
            dinner: {
                title: "High-Protein Salmon & Quinoa Pilaf",
                description: "Seared salmon fillet served over a warm quinoa salad tossed with fresh herbs, bell peppers, and lemon juice.",
                prepTime: 10,
                cookTime: 15,
                ingredients: ["Salmon Fillets (300g)", "Quinoa", "Bell Peppers", "Lemon", "Coriander"]
            }
        },
        todos: [
            { text: "Scramble eggs with spinach; toast whole wheat bread", schedule: "Breakfast Prep", timerMinutes: 5 },
            { text: "Boil sweet potato and cook quinoa in bulk (use for lunch & dinner)", schedule: "Meal Prep", timerMinutes: 15 },
            { text: "Assemble tuna quinoa bowl with vegetables", schedule: "Lunch Assembly", timerMinutes: 5 },
            { text: "Pan-sear salmon fillets; toss quinoa with bell peppers & lemon", schedule: "Dinner Prep", timerMinutes: 12 }
        ],
        groceryList: [
            { name: "Whole Wheat Bread", price: 2.80 },
            { name: "Eggs (12-pack)", price: 3.50 },
            { name: "Spinach (bag)", price: 2.00 },
            { name: "Avocado (2 pieces)", price: 3.00 },
            { name: "Quinoa (500g)", price: 4.50 },
            { name: "Sweet Potatoes (3 pieces)", price: 2.50 },
            { name: "Canned Tuna (3 cans)", price: 4.80 },
            { name: "Salmon Fillets (300g)", price: 12.00 },
            { name: "Bell Peppers & Lemon", price: 3.00 }
        ],
        substitutions: [
            { original: "Salmon Fillets", alternative: "Chicken Breast / Tilapia", reason: "Saves up to $6.50 on grocery bill" },
            { original: "Quinoa", alternative: "Brown Rice", reason: "Saves ~$2.00, high carbohydrate alternative" },
            { original: "Avocado", alternative: "Olive Oil spread", reason: "Saves ~$1.50" }
        ]
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    initTheme();
    
    // Check local storage key
    if (state.apiKey) {
        document.getElementById('apiKeyInput').value = state.apiKey;
        updateAPIStatus(true);
    }
});

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    state.theme = savedTheme;
    document.getElementById('themeToggle').textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

function setupEventListeners() {
    // Theme Toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
        const newTheme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        state.theme = newTheme;
        document.getElementById('themeToggle').textContent = newTheme === 'dark' ? '☀️' : '🌙';
    });

    // API Key Input
    document.getElementById('apiKeyInput').addEventListener('input', (e) => {
        const val = e.target.value.trim();
        state.apiKey = val;
        localStorage.setItem('gemini_api_key', val);
        updateAPIStatus(!!val);
    });

    // Option Chips selection (Day Type)
    const dayTypeChips = document.querySelectorAll('#dayTypeGroup .option-chip');
    dayTypeChips.forEach(chip => {
        chip.addEventListener('click', () => {
            dayTypeChips.forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');
            state.selectedDayType = chip.dataset.value;
        });
    });

    // Option Chips selection (Equipment)
    const equipChips = document.querySelectorAll('#equipmentGroup .option-chip');
    equipChips.forEach(chip => {
        chip.addEventListener('click', () => {
            chip.classList.toggle('selected');
            const val = chip.dataset.value;
            if (chip.classList.contains('selected')) {
                if (!state.selectedEquipment.includes(val)) state.selectedEquipment.push(val);
            } else {
                state.selectedEquipment = state.selectedEquipment.filter(item => item !== val);
            }
        });
    });

    // Generate Buttons
    document.getElementById('btnGenerate').addEventListener('click', generatePlan);
    document.getElementById('btnQuickStart').addEventListener('click', generateDemoPlan);
}

function updateAPIStatus(hasKey) {
    const badge = document.getElementById('apiStatus');
    if (hasKey) {
        badge.textContent = 'Live Gemini';
        badge.classList.remove('unset');
        badge.classList.add('set');
    } else {
        badge.textContent = 'Demo Mode';
        badge.classList.remove('set');
        badge.classList.add('unset');
    }
}

// Generate plan flow
async function generatePlan() {
    showScreen('loadingScreen');
    updateLoadingProgress('Preparing inputs and reviewing context...');

    const budget = parseFloat(document.getElementById('budgetInput').value) || 25;
    const servings = parseInt(document.getElementById('servingInput').value) || 2;
    const diet = document.getElementById('dietPreference').value;
    const level = document.getElementById('cookLevel').value;
    const context = document.getElementById('customContext').value.trim();

    if (state.apiKey) {
        try {
            updateLoadingProgress('Connecting to Gemini AI Engine...');
            const plan = await fetchGeminiPlan(state.selectedDayType, diet, level, budget, servings, state.selectedEquipment, context);
            renderDashboard(plan, budget);
        } catch (error) {
            console.error('Gemini API Error, falling back to Demo Mode:', error);
            alert('Could not generate plan with Gemini API (check your key/quota). Using Demo Plan instead.');
            generateDemoPlan();
        }
    } else {
        setTimeout(() => {
            generateDemoPlan();
        }, 1500);
    }
}

function generateDemoPlan() {
    showScreen('loadingScreen');
    updateLoadingProgress('Fetching delicious local demo recipe template...');
    
    // Choose demo based on day type
    let basePlan = DEMO_PLANS[state.selectedDayType] || DEMO_PLANS.busy;
    
    // Quick copy to prevent modifying original
    let plan = JSON.parse(JSON.stringify(basePlan));
    
    // Adapt based on servings & diet if necessary (simplified demo logic)
    const servings = parseInt(document.getElementById('servingInput').value) || 2;
    const budget = parseFloat(document.getElementById('budgetInput').value) || 25;

    // Adjust prices slightly based on servings
    plan.groceryList = plan.groceryList.map(item => {
        let multiplier = servings / 2;
        return {
            name: item.name,
            price: Math.round(item.price * multiplier * 100) / 100
        };
    });

    setTimeout(() => {
        renderDashboard(plan, budget);
    }, 1000);
}

function showScreen(screenId) {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('loadingScreen').style.display = 'none';
    document.getElementById('dashboardResults').style.display = 'none';
    
    document.getElementById(screenId).style.display = screenId === 'dashboardResults' ? 'grid' : 'flex';
}

function updateLoadingProgress(text) {
    document.getElementById('loadingStatusText').textContent = text;
}

// Gemini API call integration
async function fetchGeminiPlan(dayType, diet, level, budget, servings, equipment, context) {
    const prompt = `You are a culinary assistant. Generate a personal meal plan, interactive to-do list, grocery list with estimated ingredient prices, and substitutions for a user.
Day schedule type: ${dayType}
Dietary preferences: ${diet}
Cooking level: ${level}
Daily budget: $${budget}
Serving size: ${servings} people
Available tools: ${equipment.join(', ')}
Custom context/fridge ingredients: ${context}

Respond ONLY with a valid JSON object matching this structure:
{
  "meals": {
    "breakfast": {
      "title": "Short title",
      "description": "Short appetizing description",
      "prepTime": 5,
      "cookTime": 5,
      "ingredients": ["egg", "spinach"]
    },
    "lunch": {
      "title": "Short title",
      "description": "Short description",
      "prepTime": 10,
      "cookTime": 10,
      "ingredients": ["quinoa", "tuna"]
    },
    "dinner": {
      "title": "Short title",
      "description": "Short description",
      "prepTime": 15,
      "cookTime": 20,
      "ingredients": ["salmon", "broccoli"]
    }
  },
  "todos": [
    { "text": "Prep breakfast ingredients", "schedule": "Morning", "timerMinutes": 5 },
    { "text": "Prep salad veggies", "schedule": "Afternoon", "timerMinutes": 10 }
  ],
  "groceryList": [
    { "name": "Eggs (6 pack)", "price": 2.50 },
    { "name": "Fresh Spinach", "price": 2.00 }
  ],
  "substitutions": [
    { "original": "Asparagus", "alternative": "Broccoli", "reason": "Saves $1.50 and fits budget" }
  ]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.apiKey}`;
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        })
    });

    if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    return JSON.parse(resultText);
}

// Render results
function renderDashboard(plan, budgetLimit) {
    state.currentPlan = plan;
    showScreen('dashboardResults');

    // 1. Budget Feasibility Logic
    const totalCost = plan.groceryList.reduce((sum, item) => sum + item.price, 0);
    const progressPercent = Math.min((totalCost / budgetLimit) * 100, 100);
    
    const progressBar = document.getElementById('budgetProgressBar');
    progressBar.style.width = `${progressPercent}%`;
    
    document.getElementById('budgetSpentLabel').textContent = `Total Cost: $${totalCost.toFixed(2)}`;
    document.getElementById('budgetLimitLabel').textContent = `Limit: $${budgetLimit.toFixed(2)}`;
    
    const warningBox = document.getElementById('budgetWarningBox');
    const warningMsg = document.getElementById('budgetWarningMessage');
    
    warningBox.style.display = 'flex';
    if (totalCost > budgetLimit) {
        progressBar.className = 'budget-progress-bar over';
        warningBox.className = 'budget-warning-box warning-red';
        warningMsg.textContent = `Warning: You are $${(totalCost - budgetLimit).toFixed(2)} over budget. Check out the substitutions table below for cost savings!`;
    } else if (totalCost > budgetLimit * 0.85) {
        progressBar.className = 'budget-progress-bar';
        warningBox.className = 'budget-warning-box warning-yellow';
        warningMsg.textContent = `Caution: You are close to your budget limit. Consider cheaper substitutions to leave a safety margin.`;
    } else {
        progressBar.className = 'budget-progress-bar';
        warningBox.className = 'budget-warning-box warning-yellow';
        // Re-use yellow style but with positive message for nice styling
        warningBox.style.borderColor = 'rgba(16, 185, 129, 0.2)';
        warningBox.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
        warningBox.style.color = '#a7f3d0';
        warningMsg.textContent = `Perfect! Your plan is highly feasible and fits comfortably within your budget limits.`;
    }

    // 2. Timeline
    const timeline = document.getElementById('mealTimeline');
    timeline.innerHTML = '';
    
    const mealKeys = ['breakfast', 'lunch', 'dinner'];
    mealKeys.forEach(key => {
        const meal = plan.meals[key];
        if (!meal) return;
        
        const itemHtml = `
            <div class="timeline-item ${key}">
                <div class="timeline-dot"></div>
                <div class="timeline-header">
                    <h4 class="meal-title">${meal.title}</h4>
                    <span class="meal-meta">⌛ ${meal.prepTime + meal.cookTime} mins</span>
                </div>
                <p class="meal-desc">${meal.description}</p>
                <div class="meal-ingredients">
                    ${meal.ingredients.map(ing => `<span class="meal-ingredient-tag">${ing}</span>`).join('')}
                </div>
            </div>
        `;
        timeline.insertAdjacentHTML('beforeend', itemHtml);
    });

    // 3. To-Do List with Timers
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';
    
    // Clear any running timers
    Object.values(state.timers).forEach(clearInterval);
    state.timers = {};

    plan.todos.forEach((todo, idx) => {
        const timerHtml = todo.timerMinutes ? `
            <div class="todo-timer-container">
                <button type="button" class="btn-timer" onclick="toggleTimer(event, ${idx}, ${todo.timerMinutes})">
                    ⏱️ Start ${todo.timerMinutes}m
                </button>
                <span class="timer-display" id="timer-display-${idx}" style="display:none;">${todo.timerMinutes}:00</span>
            </div>
        ` : '';

        const itemHtml = `
            <div class="todo-item" id="todo-item-${idx}" onclick="toggleTodo(${idx})">
                <div class="todo-checkbox"></div>
                <div class="todo-details">
                    <div class="todo-text">${todo.text}</div>
                    <span class="todo-schedule-badge">${todo.schedule}</span>
                    ${timerHtml}
                </div>
            </div>
        `;
        todoList.insertAdjacentHTML('beforeend', itemHtml);
    });

    // 4. Grocery List
    const groceryList = document.getElementById('groceryList');
    groceryList.innerHTML = '';
    
    plan.groceryList.forEach((item, idx) => {
        const itemHtml = `
            <div class="grocery-item" id="grocery-item-${idx}" onclick="toggleGrocery(${idx})">
                <div class="grocery-item-left">
                    <div class="todo-checkbox"></div>
                    <span class="grocery-name">${item.name}</span>
                </div>
                <span class="grocery-price">$${item.price.toFixed(2)}</span>
            </div>
        `;
        groceryList.insertAdjacentHTML('beforeend', itemHtml);
    });

    // 5. Substitutions
    const subsBody = document.getElementById('substitutionsBody');
    subsBody.innerHTML = '';
    
    if (plan.substitutions && plan.substitutions.length > 0) {
        plan.substitutions.forEach(sub => {
            const rowHtml = `
                <tr>
                    <td class="subs-orig">${sub.original}</td>
                    <td class="subs-alt">${sub.alternative}</td>
                    <td class="subs-reason">${sub.reason}</td>
                </tr>
            `;
            subsBody.insertAdjacentHTML('beforeend', rowHtml);
        });
    } else {
        subsBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:var(--text-muted);">No substitutions needed for this plan.</td></tr>`;
    }
}

// Interaction Handlers
window.toggleTodo = function(idx) {
    const item = document.getElementById(`todo-item-${idx}`);
    if (item) {
        item.classList.toggle('completed');
    }
};

window.toggleGrocery = function(idx) {
    const item = document.getElementById(`grocery-item-${idx}`);
    if (item) {
        item.classList.toggle('checked');
    }
};

window.toggleTimer = function(event, idx, minutes) {
    event.stopPropagation(); // Avoid checking off the parent todo item
    const btn = event.currentTarget;
    const display = document.getElementById(`timer-display-${idx}`);
    
    // Stop sound if it was running or check state
    if (state.timers[idx]) {
        // Stop timer
        clearInterval(state.timers[idx]);
        delete state.timers[idx];
        btn.classList.remove('running');
        btn.innerHTML = `⏱️ Start ${minutes}m`;
        display.style.display = 'none';
    } else {
        // Start timer
        btn.classList.add('running');
        btn.innerHTML = `⏱️ Stop`;
        display.style.display = 'inline';
        
        let secondsLeft = minutes * 60;
        
        state.timers[idx] = setInterval(() => {
            secondsLeft--;
            if (secondsLeft <= 0) {
                clearInterval(state.timers[idx]);
                delete state.timers[idx];
                btn.classList.remove('running');
                btn.innerHTML = `⏱️ Finished!`;
                display.textContent = "0:00";
                playAlarm();
            } else {
                const mins = Math.floor(secondsLeft / 60);
                const secs = secondsLeft % 60;
                display.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }
};

function playAlarm() {
    // Attempt standard audio tag play
    const alarm = document.getElementById('alarmSound');
    if (alarm) {
        alarm.play().catch(e => {
            // Browser might block audio context if no user interaction.
            // Fallback to synthesizing a clean beeping tone using Web Audio API
            try {
                const ctx = new (window.AudioContext || window.webkitAudioContext)();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                
                osc.type = 'sine';
                osc.frequency.value = 880; // High A note
                
                gain.gain.setValueAtTime(0.3, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
                
                osc.start();
                osc.stop(ctx.currentTime + 1.5);
            } catch (err) {
                console.log("Audio play failed: ", err);
            }
        });
    }
}
