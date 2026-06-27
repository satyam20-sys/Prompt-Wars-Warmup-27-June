# BitePlan AI 🍳 - Personal Cooking To-Do List

BitePlan AI is a sleek, glassmorphic client-side web application designed to help users generate a customized daily meal plan and interactive cooking checklist tailored to their day's schedule, dietary preferences, available equipment, and budget constraints.

## Challenge Vertical: Cyber Culinary Personal Assistant
This micro-app focuses on transforming raw schedules and pantry variables into structured, actionable, and budget-optimized kitchen workflows.

### 🌟 Key Features
1. **Interactive Day Setup**: Choose schedules (Busy, Active, Relaxed, Remote/WFH), available cooking equipment, dietary limits, and specify custom fridge ingredients.
2. **Budget Feasibility Engine**: Automatically calculates the total cost of all planned meals against a user's defined daily budget. It alerts the user if they exceed their budget and displays cost-saving substitutions.
3. **Structured Meal Timeline**: Lists Breakfast, Lunch, and Dinner ideas with estimated prep/cook times and active ingredient tags.
4. **Interactive Cooking To-Do List**: An organized checklist of prep actions synchronized to the user's schedule with integrated active cooking countdown timers.
5. **Smart Grocery List**: A checklist showing prices for each item to easily track pantry shortages.
6. **Allergy & Budget Substitutions**: Alternative ingredient tables showing replacements and cost savings.
7. **Gemini API Integration**: Leverages the live Gemini API (`gemini-2.5-flash`) for real-time generative plans, with a robust local demo mode if no key is supplied.

---

## 🛠️ Installation & Usage

1. Open `index.html` in any modern web browser, or serve it locally:
   ```bash
   python -m http.server 8000
   ```
2. Navigate to `http://localhost:8000`.
3. (Optional) Input your Gemini API key in the configuration panel to enable live generation.
4. Choose your schedule, input your budget, and click **Generate**.
5. Follow the step-by-step checklist, start timers for cooking steps, and cross off grocery list items as you shop!

---

## 💡 Tech Stack & Design Choices
- **UI Architecture**: Single-page application built with clean semantic HTML5, modern vanilla CSS, and vanilla ES6 JavaScript.
- **Visual Design**: Sleek dark-mode glassmorphic cards using CSS backdrop filters, custom accent gradients (cyber purple/indigo/pink), custom scrollbars, and dynamic state-change micro-animations.
- **Reliability & Accessibility**: Built-in sound synthethizer fallback (Web Audio API) for cooking timers to ensure alarms work without external assets. Completely responsive layout scaling from mobile viewports to ultra-wide displays.
