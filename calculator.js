// CO2 Calculator Logic
let currentTransport = 'bike';

function setTransport(type) {
    currentTransport = type;
    
    // Reset all buttons
    document.querySelectorAll('.transport-btn').forEach(btn => {
        btn.classList.remove('border-emerald-600', 'bg-emerald-50');
        btn.classList.add('border-stone-200');
    });
    
    // Set active button
    const activeBtn = document.getElementById(`btn-${type}`);
    activeBtn.classList.remove('border-stone-200');
    activeBtn.classList.add('border-emerald-600', 'bg-emerald-50');
    
    updateCalculator();
}

function updateCalculator() {
    const distance = parseInt(document.getElementById('distance').value);
    const weight = parseInt(document.getElementById('weight').value);
    const ecoPackaging = document.getElementById('eco-packaging').checked;
    
    // Update display values
    document.getElementById('distance-value').textContent = `${distance} км`;
    document.getElementById('weight-value').textContent = `${weight} кг`;
    
    // CO2 calculation factors (grams per km)
    const transportFactors = {
        'bike': 0,        // 0g CO2 per km (human powered)
        'electric': 20,   // 20g CO2 per km (from electricity generation)
        'gas': 120,       // 120g CO2 per km (LPG/CNG)
        'gasoline': 160   // 160g CO2 per km (petrol)
    };
    
    // Normal delivery (diesel van) factor: ~150g per km + weight factor
    const normalDeliveryFactor = 150 + (weight * 5); // 5g per kg
    
    // Eco delivery calculation
    const ecoFactor = transportFactors[currentTransport] + (weight * 2); // 2g per kg for eco
    const ecoCO2 = (distance * ecoFactor) + (ecoPackaging ? 0 : 50); // +50g if not eco packaging
    
    // Normal delivery calculation
    const normalCO2 = distance * normalDeliveryFactor;
    
    // Savings
    const savedCO2 = Math.max(0, normalCO2 - ecoCO2);
    
    // Tree equivalent (1 tree absorbs ~60g CO2 per day, ~22kg per year)
    // We'll use daily absorption for comparison: 60g per day
    const treesEquivalent = (savedCO2 / 60).toFixed(1);
    
    // Update results with animation
    animateValue('saved-co2', savedCO2, ' г CO₂');
    
    // Update trees text
    const treesText = treesEquivalent < 0.1 
        ? 'Это эквивалентно выращиванию 1 дерева целый день'
        : `Это эквивалентно ${treesEquivalent} деревьям (1 день роста)`;
    document.getElementById('trees-equivalent').textContent = treesText;
    
    // Update comparison text
    let comparisonText = '';
    if (savedCO2 > 1000) {
        comparisonText = `Обычная доставка выбросила бы в ${(normalCO2/ecoCO2).toFixed(0)} раз больше CO₂!`;
    } else if (savedCO2 > 100) {
        comparisonText = 'Вы сделали отличный выбор для планеты!';
    } else {
        comparisonText = 'Каждый грамм CO₂ имеет значение!';
    }
    document.getElementById('comparison-text').textContent = comparisonText;
}

function animateValue(elementId, value, suffix) {
    const element = document.getElementById(elementId);
    const start = parseInt(element.textContent) || 0;
    const duration = 500;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const current = Math.floor(start + (value - start) * easeProgress);
        
        element.textContent = current + suffix;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Initialize calculator on load
document.addEventListener('DOMContentLoaded', function() {
    updateCalculator();
});