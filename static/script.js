// Global variables - Now using separate HTML files
let currentPage = 'home';

// Page navigation functions - Removed since using separate files
// Navigation is now handled by HTML href links

// Crop Recommendation - Event listener is now added in DOMContentLoaded

// --- USER AUTHENTICATION & PROFILE UI ---
function checkLoginState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const username = localStorage.getItem('username');

    if (isLoggedIn && username) {
        updateNavForLoggedInUser(username);
    }
}

function updateNavForLoggedInUser(username) {
    const authLinks = document.querySelector('.auth-links');
    if (authLinks) {
        authLinks.style.display = 'none'; // Hide Login/Signup buttons

        // Add "Organisations" & "Dashboard" links to Nav
        const navLinks = document.querySelector('.nav-links');

        // Add Dashboard Link
        if (!document.getElementById('nav-dash-link')) {
            const dashLink = document.createElement('a');
            dashLink.href = "/dashboard";
            dashLink.id = "nav-dash-link";
            dashLink.innerHTML = "🏠 Dashboard";
            navLinks.insertBefore(dashLink, navLinks.firstChild);
        }

        // Add Organisations Link
        if (!document.getElementById('nav-org-link')) {
            const orgLink = document.createElement('a');
            orgLink.href = "/organisations";
            orgLink.id = "nav-org-link";
            orgLink.innerHTML = "🏢 Organisations";
            // Insert after dashboard
            const dashLink = document.getElementById('nav-dash-link');
            if (dashLink && dashLink.nextSibling) {
                navLinks.insertBefore(orgLink, dashLink.nextSibling);
            } else {
                navLinks.appendChild(orgLink);
            }
        }

        // Create User Profile Section
        const nav = document.querySelector('.nav');

        // Check if profile section already exists to avoid duplicates
        if (document.querySelector('.user-profile-section')) return;

        const profileSection = document.createElement('div');
        profileSection.className = 'user-profile-section';
        profileSection.innerHTML = `
            <div class="user-profile-info">
                <span class="profile-icon">👤</span>
                <span class="profile-name">${username}</span>
            </div>
            <button onclick="logout()" class="btn-logout">Logout 🚪</button>
        `;

        nav.appendChild(profileSection);

        // Optional: Update Hero section if on Home Page
        const heroContent = document.querySelector('.hero .container');
        if (heroContent && !document.getElementById('hero-dash-btn')) {
            const dashBtn = document.createElement('button');
            dashBtn.id = 'hero-dash-btn';
            dashBtn.className = 'btn';
            dashBtn.style.marginTop = '20px';
            dashBtn.style.maxWidth = '300px';
            dashBtn.innerHTML = '🚀 Go to your Dashboard';
            dashBtn.onclick = () => window.location.href = '/dashboard';

            // Insert after the subtitle (paragraph)
            const p = heroContent.querySelector('p');
            if (p) {
                p.insertAdjacentElement('afterend', dashBtn);
            }
        }
    }
}

function logout() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        localStorage.removeItem('role');
        window.location.reload();
    }
}


function displayCropResults(result) {
    const resultsDiv = document.getElementById('crop-results');
    resultsDiv.style.display = 'block';

    const confidencePercentage = (result.prediction_confidence * 100).toFixed(1);

    resultsDiv.innerHTML = `
        <div style="background: linear-gradient(145deg, rgba(26, 26, 26, 0.95) 0%, rgba(45, 74, 62, 0.95) 100%); border: 2px solid rgba(74, 124, 89, 0.4); border-radius: 16px; padding: 28px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; color: #9FE29F; font-weight: 700; font-size: 1.5rem;">
                <span style=\"font-size: 1.8rem;\">🌿</span> Recommended Crop
            </div>
            <div style="font-size: 2rem; color: #b6f5b6; font-weight: 800; margin-bottom: 8px;">${result.predicted_crop}</div>
            <div style="color: #6b9c7a; margin-bottom: 12px;">Confidence: ${confidencePercentage}%</div>
            <div style="color: #c8e6c9;">Based on your soil and environmental conditions, this crop is most suitable for cultivation.</div>
        </div>
    `;
}

// Weather functions
async function fetchWeatherData() {
    try {
        const response = await fetch('/api/weather-prediction');
        const data = await response.json();
        displayWeatherData(data);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('current-weather').innerHTML = '<p style="color: #e74c3c;">Error loading weather data</p>';
        document.getElementById('forecast-grid').innerHTML = '<p style="color: #e74c3c;">Error loading forecast data</p>';
    }
}

async function getWeatherWorkflow() {
    // 1. Get the user input
    const cityInput = document.getElementById('city-input').value; // e.g., "Pune"

    // UI: Show loading state
    document.getElementById('weather-status').innerText = "Fetching current weather...";

    try {
        // --- STEP 1: Get Current Weather & Coordinates ---
        const currentResponse = await fetch('/api/get-current-weather', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ city: cityInput })
        });

        const currentData = await currentResponse.json();

        if (currentData.status !== "success") {
            alert("City not found!");
            return;
        }

        // DISPLAY TOP SECTION (Instant)
        updateCurrentWeatherUI(currentData.current_weather);

        // --- STEP 2: Use Coordinates to Get GRU Forecast ---
        document.getElementById('weather-status').innerText = "Running AI Forecast Model...";

        const forecastResponse = await fetch('/api/get-gru-forecast', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lat: currentData.coordinates.lat,
                lon: currentData.coordinates.lon
            })
        });

        const forecastData = await forecastResponse.json();

        // DISPLAY BOTTOM SECTION (After delay)
        updateForecastUI(forecastData.forecast);
        document.getElementById('weather-status').innerText = "Forecast Complete";

    } catch (error) {
        console.error("Workflow Error:", error);
    }
}

// Helper function to update the Top Section
function updateCurrentWeatherUI(data) {
    document.getElementById('temp-display').innerText = `${data.temperature}°C`;
    document.getElementById('humidity-display').innerText = `${data.humidity}%`;
    document.getElementById('rain-display').innerText = `${data.rainfall}mm`;
    // ... update other fields
}

// Helper function to update the Bottom Section (Chart/Table)
function updateForecastUI(forecastList) {
    console.log("7-Day GRU Forecast:", forecastList);
    // Add your logic here to render the chart or table
}

function displayWeatherData(data) {
    // Current weather
    const currentWeatherDiv = document.getElementById('current-weather');
    currentWeatherDiv.innerHTML = `
        <div class="weather-card">
            <h4>🌡️ Temperature</h4>
            <p>${data.current_weather.temperature}°C</p>
        </div>
        <div class="weather-card">
            <h4>💧 Humidity</h4>
            <p>${data.current_weather.humidity}%</p>
        </div>
        <div class="weather-card">
            <h4>🌧️ Rainfall</h4>
            <p>${data.current_weather.rainfall}mm</p>
        </div>
        <div class="weather-card">
            <h4>💨 Wind Speed</h4>
            <p>${data.current_weather.wind_speed} km/h</p>
        </div>
        <div class="weather-card">
            <h4>🧭 Pressure</h4>
            <p>${data.current_weather.pressure ?? '—'} hPa</p>
        </div>
    `;

    // Forecast
    const forecastDiv = document.getElementById('forecast-grid');
    let forecastHTML = '';
    data.predictions.forEach(day => {
        forecastHTML += `
            <div class="weather-card">
                <h4>${new Date(day.date).toDateString()}</h4>
                <p style="font-size: 1.5rem; margin: 10px 0;"><strong>${day.temperature}°C</strong></p>
                <p>Humidity: ${day.humidity}%</p>
                <p>Rain: ${day.rainfall ?? '—'} mm</p>
                <p>Wind: ${day.wind_speed ?? '—'} km/h</p>
            </div>
        `;
    });
    forecastDiv.innerHTML = forecastHTML;
}

// Market functions - crop + city specific trend
let marketTrendChart = null;

async function fetchSpecificMarketTrend(crop, city) {
    const statusEl = document.getElementById('market-status');
    const outputEl = document.getElementById('market-trend-output');
    const titleEl = document.getElementById('market-trend-title');
    const summaryEl = document.getElementById('market-trend-summary');

    if (statusEl) {
        statusEl.style.color = '#7f8c8d';
        statusEl.textContent = 'Loading trend from market dataset...';
    }

    try {
        const response = await fetch('/api/market-trend', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ crop, city })
        });
        const contentType = response.headers.get('content-type') || '';
        let data;
        if (contentType.includes('application/json')) {
            data = await response.json();
        } else {
            const text = await response.text();
            throw new Error('Server returned non-JSON response. Please check if the backend is running and the API route exists.');
        }

        if (!response.ok) {
            const msg = data && data.message ? data.message : 'Something went wrong';
            throw new Error(msg);
        }

        if (data.status === 'no_data') {
            if (statusEl) {
                statusEl.style.color = '#e74c3c';
                statusEl.textContent = data.message || 'No data found for this selection.';
            }
            if (outputEl) outputEl.style.display = 'none';
            return;
        }

        const trend = data.trend;
        if (!trend || !trend.has_data) {
            if (statusEl) {
                statusEl.style.color = '#e74c3c';
                statusEl.textContent = 'No data found for this selection.';
            }
            if (outputEl) outputEl.style.display = 'none';
            return;
        }

        if (titleEl) {
            titleEl.textContent = `${trend.crop} price trend in ${trend.city} (2020–2025)`;
        }

        // Render chart
        const ctx = document.getElementById('market-trend-chart').getContext('2d');
        if (marketTrendChart) {
            marketTrendChart.destroy();
        }

        marketTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: trend.years,
                datasets: [
                    {
                        label: 'Min Price',
                        data: trend.min_prices,
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        borderDash: [4, 4],
                        tension: 0.2
                    },
                    {
                        label: 'Modal Price',
                        data: trend.modal_prices,
                        borderColor: '#2ecc71',
                        backgroundColor: 'rgba(46, 204, 113, 0.15)',
                        borderWidth: 3,
                        tension: 0.3
                    },
                    {
                        label: 'Max Price',
                        data: trend.max_prices,
                        borderColor: '#e67e22',
                        backgroundColor: 'rgba(230, 126, 34, 0.1)',
                        borderDash: [4, 4],
                        tension: 0.2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ecf0f1'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#bdc3c7' },
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    },
                    y: {
                        ticks: {
                            color: '#bdc3c7',
                            callback: value => `₹${value}`
                        },
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }
                    }
                }
            }
        });

        // Summary cards
        if (summaryEl) {
            summaryEl.innerHTML = `
                <div style="background: rgba(26, 26, 26, 0.9); border-radius: 14px; padding: 18px; border: 1px solid rgba(74, 124, 89, 0.5);">
                    <h4 style="margin-bottom: 8px;">Average Sale Price</h4>
                    <p style="font-size: 1.4rem;"><strong>₹${trend.avg_sale_price.toFixed(0)}</strong> / quintal</p>
                    <p style="color: #7f8c8d; font-size: 0.9rem;">Based on modal prices across years.</p>
                </div>
                <div style="background: rgba(26, 26, 26, 0.9); border-radius: 14px; padding: 18px; border: 1px solid rgba(74, 124, 89, 0.5);">
                    <h4 style="margin-bottom: 8px;">Price Range (2020–2025)</h4>
                    <p>Min: <strong>₹${trend.min_price.toFixed(0)}</strong> / quintal</p>
                    <p>Max: <strong>₹${trend.max_price.toFixed(0)}</strong> / quintal</p>
                    <p style="color: #7f8c8d; font-size: 0.9rem;">Average spread: ₹${trend.avg_spread.toFixed(0)} (${trend.volatility} volatility)</p>
                </div>
                <div style="background: rgba(26, 26, 26, 0.9); border-radius: 14px; padding: 18px; border: 1px solid rgba(74, 124, 89, 0.5);">
                    <h4 style="margin-bottom: 8px;">Market Status</h4>
                    <p style="font-size: 1.2rem;">
                        <span style="margin-right: 6px;">${trend.status_icon}</span>
                        <strong>${trend.market_status}</strong>
                    </p>
                    <p style="color: #7f8c8d; font-size: 0.9rem;">Comparison of first vs last year modal price.</p>
                </div>
            `;
        }

        if (statusEl) {
            statusEl.style.color = '#2ecc71';
            statusEl.textContent = 'Trend loaded successfully.';
        }
        if (outputEl) {
            outputEl.style.display = 'block';
        }
    } catch (error) {
        console.error('Error:', error);
        if (statusEl) {
            statusEl.style.color = '#e74c3c';
            statusEl.textContent = error.message || 'Error loading market trend';
        }
        const outputEl = document.getElementById('market-trend-output');
        if (outputEl) outputEl.style.display = 'none';
    }
}

// E-commerce functions
function toggleAddProductForm() {
    const form = document.getElementById('add-product-form');
    const btn = document.getElementById('add-product-btn');

    if (form.style.display === 'none') {
        form.style.display = 'block';
        btn.textContent = '❌ Cancel';
    } else {
        form.style.display = 'none';
        btn.textContent = '➕ Add New Product';
    }
}

async function fetchProducts() {
    try {
        const response = await fetch('/api/marketplace/list');
        const data = await response.json();
        // Backend returns a list directly, not {products: [...]}
        displayProducts(data);
    } catch (error) {
        console.error('Error in fetchProducts:', error);
        document.getElementById('products-grid').innerHTML = `<p style="color: #e74c3c;">Error loading products: ${error.message}</p>`;
    }
}

function displayProducts(products) {
    const productsGrid = document.getElementById('products-grid');
    const productsCount = document.getElementById('products-count');

    productsCount.textContent = products.length;

    let productsHTML = '';
    products.forEach(product => {
        productsHTML += `
            <div class="product-card">
                <h3>${product.name}</h3>
                <div class="product-price">₹${product.price}</div>
                <div class="product-details">
                    <p><strong>Seller:</strong> ${product.added_by || product.seller || 'Unknown'}</p>
                    <p><strong>Category:</strong> ${product.category || 'General'}</p>
                    <p><strong>Mode:</strong> ${product.mode || 'Sell'}</p>
                    <p><strong>Quantity:</strong> ${product.quantity}</p>
                    <p class="desc-text">${product.description || ''}</p>
                </div>
            </div>
        `;
    });
    productsGrid.innerHTML = productsHTML;
}

// Add product form submission - Event listener is now added in DOMContentLoaded

// Chatbot functions
function toggleChatbot() {
    const chatbotWindow = document.getElementById('chatbot-window');
    if (chatbotWindow.style.display === 'none') {
        chatbotWindow.style.display = 'flex';
    } else {
        chatbotWindow.style.display = 'none';
    }
}

function handleChatbotKeyPress(event) {
    if (event.key === 'Enter') {
        const input = event.target;
        const message = input.value.trim();

        if (message) {
            addUserMessage(message);
            input.value = '';

            // Simulate bot response
            setTimeout(() => {
                const botResponse = getBotResponse(message);
                addBotMessage(botResponse);
            }, 1000);
        }
    }
}

function addUserMessage(message) {
    const messagesDiv = document.getElementById('chatbot-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.textContent = message;
    messagesDiv.appendChild(messageDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function addBotMessage(message) {
    const messagesDiv = document.getElementById('chatbot-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.textContent = message;
    messagesDiv.appendChild(messageDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function getBotResponse(message) {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        return "Hello! I'm your agricultural assistant. How can I help you today?";
    } else if (lowerMessage.includes('crop') || lowerMessage.includes('recommend')) {
        return "I can help you with crop recommendations! Just provide your soil parameters (N, P, K, pH, rainfall) and I'll suggest the best crops.";
    } else if (lowerMessage.includes('weather')) {
        return "I can provide weather forecasts to help you plan your farming activities. Check the weather page for detailed forecasts.";
    } else if (lowerMessage.includes('market') || lowerMessage.includes('price')) {
        return "I can show you current market trends and prices for various crops. Visit the market trends page for the latest information.";
    } else if (lowerMessage.includes('sell') || lowerMessage.includes('buy')) {
        return "You can buy and sell products on our marketplace! Just go to the e-commerce page and add your products or browse available items.";
    } else {
        return "I'm here to help with your farming needs! You can ask me about crops, weather, market trends, or how to sell your products.";
    }
}

// Initialize page
document.addEventListener('DOMContentLoaded', function () {
    console.log('AgriAid+ loaded successfully!');

    // Check user login status immediately
    checkLoginState();

    // Check if we're on a page that needs data loading
    if (document.getElementById('crop-form')) {
        console.log('Crop recommendation page loaded');
        // Add event listener for crop form
        document.getElementById('crop-form').addEventListener('submit', async function (e) {
            e.preventDefault();

            const formData = new FormData(e.target);
            const data = {
                N: parseInt(formData.get('N')),
                P: parseInt(formData.get('P')),
                K: parseInt(formData.get('K')),
                ph: parseFloat(formData.get('ph')),
                rainfall: parseFloat(formData.get('rainfall')),
                model_choice: formData.get('model_choice')
            };

            try {
                const response = await fetch('/api/crop-recommendation', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data)
                });

                const result = await response.json();
                displayCropResults(result);
            } catch (error) {
                console.error('Error:', error);
                alert('Error getting crop recommendation. Please try again.');
            }
        });
    }
    // Nakshatra page handler
    if (document.getElementById('nakshatra-results')) {
        console.log('Nakshatra page loaded');
    }
    if (document.getElementById('weather-results')) {
        console.log('Weather page loaded');
        fetchWeatherData();
    }
    if (document.getElementById('market-results')) {
        console.log('Market page loaded');
        const form = document.getElementById('market-trend-form');
        if (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                const crop = document.getElementById('crop-select').value;
                const city = document.getElementById('city-select').value;
                if (!crop || !city) {
                    const statusEl = document.getElementById('market-status');
                    if (statusEl) {
                        statusEl.style.color = '#e74c3c';
                        statusEl.textContent = 'Please select both crop and city.';
                    }
                    return;
                }
                fetchSpecificMarketTrend(crop, city);
            });
        }
    }
    if (document.getElementById('products-results')) {
        console.log('E-commerce page loaded');
        fetchProducts();

        // Add event listener for add product form
        document.getElementById('add-product-form').addEventListener('submit', async function (e) {
            e.preventDefault();

            const username = localStorage.getItem('username');
            if (!username) {
                alert("Please login to add products!");
                window.location.href = '/login';
                return;
            }

            const product = {
                name: document.getElementById('product-name').value,
                price: parseFloat(document.getElementById('product-price').value),
                category: document.getElementById('product-category').value,
                mode: document.getElementById('product-mode').value,
                quantity: document.getElementById('product-quantity').value,
                description: `Location: ${document.getElementById('product-location').value}`, // Formatting location into description for now as schema differs slightly
                username: username,
                role: localStorage.getItem('role') || 'user'
            };

            try {
                const response = await fetch('/api/marketplace/add', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(product)
                });

                const result = await response.json();
                if (result.message) {
                    alert('Product added successfully!');
                    this.reset();
                    toggleAddProductForm();
                    fetchProducts();
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Error adding product. Please try again.');
            }
        });
    }

    // Organizations Page Handler
    if (document.getElementById('org-grid')) {
        console.log('Organizations page loaded');
        fetchOrganizations();
    }

    async function fetchOrganizations() {
        try {
            const response = await fetch('/api/admin/list');
            if (!response.ok) throw new Error('Failed to fetch organizations');
            const data = await response.json();
            displayOrganizations(data);
        } catch (error) {
            console.error('Error fetching organizations:', error);
            document.getElementById('org-grid').innerHTML = `
                <div class="org-loading" style="color: #e74c3c;">
                    Error loading organizations. Please try again later.
                </div>
            `;
        }
    }

    function displayOrganizations(organizations) {
        const grid = document.getElementById('org-grid');
        if (organizations.length === 0) {
            grid.innerHTML = '<div class="org-loading">No organizations found.</div>';
            return;
        }

        let html = '';
        organizations.forEach(org => {
            html += `
                <div class="org-card">
                    <div class="org-icon">🏢</div>
                    <div class="org-name">${org.name || org.username}</div>
                    
                    <div class="org-detail">
                        <i>📞</i>
                        <span>${org.contact_number || 'Not provided'}</span>
                    </div>
                    
                    <div class="org-detail">
                        <i>📍</i>
                        <span>${org.address || 'Location not available'}</span>
                    </div>
                </div>
            `;
        });
        grid.innerHTML = html;
    }

    // Fertilizer recommendation handler
    const fertBtn = document.getElementById('fertilizer-btn');
    if (fertBtn) {
        fertBtn.addEventListener('click', async function (e) {
            e.preventDefault();

            // Show loading state
            const fertResults = document.getElementById('fertilizer-results');
            fertResults.style.display = 'block';
            fertResults.innerHTML = `
                <div style="background: linear-gradient(145deg, rgba(26, 26, 26, 0.95) 0%, rgba(45, 74, 62, 0.95) 100%); border: 2px solid rgba(74, 124, 89, 0.4); border-radius: 16px; padding: 28px; text-align: center;">
                    <div style="margin-bottom: 15px; color: #98B6FF; font-weight: 700; font-size: 1.2rem;">
                        <span style=\"font-size: 1.5rem;\">⏳</span> Processing your request...
                    </div>
                    <div style="color: #c8e6c9;">Analyzing soil parameters and crop requirements...</div>
                </div>
            `;

            // Get form values
            const soilColor = document.getElementById('soilColor').value.toLowerCase(); // Convert to lowercase
            const nitrogen = parseFloat(document.getElementById('fN').value);
            const phosphorus = parseFloat(document.getElementById('fP').value);
            const potassium = parseFloat(document.getElementById('fK').value);
            const pH = parseFloat(document.getElementById('fpH').value);
            const rainfall = parseFloat(document.getElementById('fRain').value);
            const temperature = parseFloat(document.getElementById('fTemp').value);
            const crop = document.getElementById('fCrop').value.toLowerCase(); // Convert to lowercase

            // Prepare data for API
            const data = {
                "Soil_color": soilColor,
                "Nitrogen": nitrogen,
                "Phosphorus": phosphorus,
                "Potassium": potassium,
                "pH": pH,
                "Rainfall": rainfall,
                "Temperature": temperature,
                "Crop": crop
            };

            try {
                // Call the fertilizer prediction API
                const response = await fetch('/predict', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data)
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Error predicting fertilizer');
                }

                const result = await response.json();
                displayFertilizerResults(result);

            } catch (error) {
                console.error('Error:', error);
                fertResults.innerHTML = `
                    <div style="background: linear-gradient(145deg, rgba(26, 26, 26, 0.95) 0%, rgba(45, 74, 62, 0.95) 100%); border: 2px solid rgba(231, 76, 60, 0.4); border-radius: 16px; padding: 28px;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; color: #e74c3c; font-weight: 700; font-size: 1.5rem;">
                            <span style=\"font-size: 1.8rem;\">⚠️</span> Error
                        </div>
                        <div style="color: #e8f5e8; margin-bottom: 8px;">${error.message}</div>
                        <div style="color: #c8e6c9; font-size: 0.9rem;">
                            Please check your inputs and try again. Make sure all values are within acceptable ranges.
                            <br>If the problem persists, the model might not recognize some input values.
                        </div>
                    </div>
                `;
            }
        });
    }

    // Function to display fertilizer prediction results
    function displayFertilizerResults(result) {
        const fertResults = document.getElementById('fertilizer-results');

        fertResults.innerHTML = `
            <div style="background: linear-gradient(145deg, rgba(26, 26, 26, 0.95) 0%, rgba(45, 74, 62, 0.95) 100%); border: 2px solid rgba(74, 124, 89, 0.4); border-radius: 16px; padding: 28px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; color: #98B6FF; font-weight: 700; font-size: 1.5rem;">
                    <span style=\"font-size: 1.8rem;\">🧪</span> Recommended Fertilizer
                </div>
                <div style="font-size: 2rem; color: #B4C9FF; font-weight: 800; margin-bottom: 8px;">${result.predicted_fertilizer}</div>
                <div style="color: #c8e6c9; margin-bottom: 15px;">${result.explanation}</div>
                <div style="color: #6b9c7a; font-size: 0.9rem; border-top: 1px solid rgba(74, 124, 89, 0.3); padding-top: 15px; margin-top: 10px;">
                    Based on ML model analysis of your soil parameters and crop requirements.
                </div>
            </div>
        `;
    }
});

// Nakshatra API caller with validation and error handling
async function getNakshatra() {
    const resultsDiv = document.getElementById('nakshatra-results');
    if (!resultsDiv) return;

    const dateInput = document.getElementById('nakshatra-date');
    const date = dateInput ? dateInput.value : '';

    if (!date) {
        resultsDiv.style.display = 'block';
        resultsDiv.innerHTML = `
            <div style="background: linear-gradient(145deg, rgba(26, 26, 26, 0.95) 0%, rgba(231, 76, 60, 0.15) 100%); border: 2px solid rgba(231, 76, 60, 0.4); border-radius: 16px; padding: 28px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; color: #e74c3c; font-weight: 700; font-size: 1.2rem;">
                    <span style=\"font-size: 1.5rem;\">⚠️</span> Please select a date
                </div>
                <div style="color: #e8f5e8;">A date in YYYY-MM-DD format is required.</div>
            </div>
        `;
        return;
    }

    // Loading state
    resultsDiv.style.display = 'block';
    resultsDiv.innerHTML = `
        <div style="background: linear-gradient(145deg, rgba(26, 26, 26, 0.95) 0%, rgba(45, 74, 62, 0.95) 100%); border: 2px solid rgba(74, 124, 89, 0.4); border-radius: 16px; padding: 28px; text-align: center;">
            <div style="margin-bottom: 15px; color: #98B6FF; font-weight: 700; font-size: 1.2rem;">
                <span style=\"font-size: 1.5rem;\">⏳</span> Calculating Nakshatra...
            </div>
            <div style="color: #c8e6c9;">Please wait a moment.</div>
        </div>
    `;

    try {
        const response = await fetch('/nakshatra', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date })
        });

        const data = await response.json();

        if (!response.ok) {
            const message = data && data.message ? data.message : 'Unexpected error';
            throw new Error(message);
        }

        const crops = Array.isArray(data.Recommended_Crops) ? data.Recommended_Crops.join(', ') : '';

        resultsDiv.innerHTML = `
            <div style="background: linear-gradient(145deg, rgba(26, 26, 26, 0.95) 0%, rgba(45, 74, 62, 0.95) 100%); border: 2px solid rgba(74, 124, 89, 0.4); border-radius: 16px; padding: 28px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; color: #9FE29F; font-weight: 700; font-size: 1.5rem;">
                    <span style=\"font-size: 1.8rem;\">🌙</span> Nakshatra Result
                </div>
                <div style="font-size: 1.6rem; color: #b6f5b6; font-weight: 700; margin-bottom: 8px;">${data.Nakshatra_Name}</div>
                <div style="color: #c8e6c9; margin-bottom: 12px;">${data.Nakshatra_Details}</div>
                <div style="color: #6b9c7a; margin-bottom: 6px;">Rating: <strong>${data.Rating} / 5</strong></div>
                <div style="color: #c8e6c9;">Recommended Crops: <strong>${crops}</strong></div>
            </div>
        `;
    } catch (error) {
        console.error('Error:', error);
        resultsDiv.innerHTML = `
            <div style="background: linear-gradient(145deg, rgba(26, 26, 26, 0.95) 0%, rgba(231, 76, 60, 0.15) 100%); border: 2px solid rgba(231, 76, 60, 0.4); border-radius: 16px; padding: 28px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px; color: #e74c3c; font-weight: 700; font-size: 1.5rem;">
                    <span style=\"font-size: 1.8rem;\">⚠️</span> Error
                </div>
                <div style="color: #e8f5e8;">${error.message}</div>
            </div>
        `;
    }
}
