
const toggleBtn = document.getElementById('toggleBtn');
const sideNav = document.getElementById('sideNav');

const inputsRow = document.getElementById('inputsRow');
const resultsRow = document.getElementById('resultsRow');

const links = document.querySelectorAll('.links li');

const searchBtn = links[0];
const categoriesBtn = links[1];
const areaBtn = links[2];
const ingredientsBtn = links[3];
const contactBtn = links[4];

const API = 'https://www.themealdb.com/api/json/v1/1';

// ================= SIDEBAR =================

toggleBtn.addEventListener('click', () => {
    sideNav.classList.toggle('open');

    toggleBtn.textContent = sideNav.classList.contains('open')
        ? '✖'
        : '☰';
});

links.forEach(link => {
    link.addEventListener('click', () => {
        sideNav.classList.remove('open');
        toggleBtn.textContent = '☰';
    });
});

// ================= CLEAR CONTENT =================

function clearInputs() {
    inputsRow.innerHTML = '';
    resultsRow.innerHTML = '';
}

// ================= LOADING =================

function showLoading() {
    resultsRow.innerHTML = `
        <div class="col-12 d-flex justify-content-center align-items-center">
            <div class="sk-chase">
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
                <div class="sk-chase-dot"></div>
            </div>
        </div>
    `;
}

// ================= ESCAPE HTML =================

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => {
        const entities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };

        return entities[char];
    });
}

// ================= DISPLAY MEALS =================

function displayMeals(meals) {
    resultsRow.innerHTML = '';

    if (!Array.isArray(meals) || meals.length === 0) {
        resultsRow.innerHTML = `
            <div class="col-12 text-center text-white">
                <h3>No Meals Found</h3>
            </div>
        `;
        return;
    }

    meals.forEach(meal => {
        resultsRow.innerHTML += `
            <div class="col-md-6 col-lg-4 col-xl-3">
                <div class="meal position-relative overflow-hidden rounded-3"
                    role="button"
                    data-meal-id="${escapeHTML(meal.idMeal)}">

                    <img
                        src="${escapeHTML(meal.strMealThumb)}"
                        class="w-100"
                        alt="${escapeHTML(meal.strMeal)}"
                    >

                    <div class="layer position-absolute top-0 start-0 w-100 h-100
                        d-flex align-items-center p-2">

                        <h3>${escapeHTML(meal.strMeal)}</h3>

                    </div>
                </div>
            </div>
        `;
    });

    resultsRow.querySelectorAll('[data-meal-id]').forEach(card => {
        card.addEventListener('click', () => {
            getMealDetails(card.dataset.mealId);
        });
    });
}

// ================= GET CATEGORIES =================

async function getCategories() {
    clearInputs();
    showLoading();

    try {
        const response = await fetch(`${API}/categories.php`);

        if (!response.ok) {
            throw new Error('Failed to load categories');
        }

        const data = await response.json();

        const categories = Array.isArray(data.categories)
            ? data.categories
            : [];

        resultsRow.innerHTML = '';

        if (categories.length === 0) {
            resultsRow.innerHTML = `
                <div class="col-12 text-center text-white">
                    <h3>No Categories Found</h3>
                </div>
            `;
            return;
        }

        categories.forEach(category => {
            resultsRow.innerHTML += `
                <div class="col-md-6 col-lg-4 col-xl-3">
                    <div class="category text-center position-relative overflow-hidden rounded-3"
                        role="button"
                        data-category="${escapeHTML(category.strCategory)}">

                        <img
                            src="${escapeHTML(category.strCategoryThumb)}"
                            class="w-100"
                            alt="${escapeHTML(category.strCategory)}"
                        >

                        <div class="one position-absolute top-0 start-0 w-100 h-100
                            d-flex flex-column align-items-center justify-content-center p-2">

                            <h3>${escapeHTML(category.strCategory)}</h3>

                            <p>
                                ${escapeHTML(category.strCategoryDescription)}
                            </p>

                        </div>
                    </div>
                </div>
            `;
        });

        resultsRow.querySelectorAll('[data-category]').forEach(card => {
            card.addEventListener('click', () => {
                getMealsByCategory(card.dataset.category);
            });
        });

    } catch (error) {
        console.log(error);

        resultsRow.innerHTML = `
            <div class="col-12 text-center text-white">
                <h3>Something went wrong. Please try again.</h3>
            </div>
        `;
    }
}

// ================= MEALS BY CATEGORY =================

async function getMealsByCategory(category) {
    clearInputs();
    showLoading();

    try {
        const response = await fetch(
            `${API}/filter.php?c=${encodeURIComponent(category)}`
        );

        if (!response.ok) {
            throw new Error('Failed to load meals');
        }

        const data = await response.json();

        displayMeals(data.meals);

    } catch (error) {
        console.log(error);

        resultsRow.innerHTML = `
            <div class="col-12 text-center text-white">
                <h3>Something went wrong</h3>
            </div>
        `;
    }
}

// ================= SEARCH =================

function showSearchInputs() {
    clearInputs();

    inputsRow.innerHTML = `
        <div class="col-12 col-md-10 col-lg-8 mx-auto">
            <div class="search-box">
                <i class="fa-solid fa-magnifying-glass search-icon"></i>

                <input
                    type="text"
                    id="searchInput"
                    class="search-input"
                    placeholder="Search for meals..."
                    autocomplete="off"
                >

                <button type="button" id="searchButton">
                    Search
                </button>
            </div>
        </div>
    `;

    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');

    searchButton.addEventListener('click', searchMeals);

    searchInput.addEventListener('input', searchMeals);

    searchInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            searchMeals();
        }
    });
}

async function searchMeals() {
    const searchInput = document.getElementById('searchInput');

    if (!searchInput) return;

    const value = searchInput.value.trim();

    if (!value) {
        resultsRow.innerHTML = '';
        return;
    }

    showLoading();

    try {
        let url;

        if (value.length === 1) {
            url = `${API}/search.php?f=${encodeURIComponent(value)}`;
        } else {
            url = `${API}/search.php?s=${encodeURIComponent(value)}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Search request failed');
        }

        const data = await response.json();

        displayMeals(data.meals);

    } catch (error) {
        console.log(error);

        resultsRow.innerHTML = `
            <div class="col-12 text-center text-white">
                <h3>Search failed. Please try again.</h3>
            </div>
        `;
    }
}

// ================= MEAL DETAILS =================

async function getMealDetails(id) {
    inputsRow.innerHTML = '';
    resultsRow.innerHTML = '';

    showLoading();

    try {
        const response = await fetch(
            `${API}/lookup.php?i=${encodeURIComponent(id)}`
        );

        if (!response.ok) {
            throw new Error('Failed to load meal details');
        }

        const data = await response.json();

        const meal = Array.isArray(data.meals)
            ? data.meals[0]
            : null;

        if (!meal) {
            resultsRow.innerHTML = `
                <div class="col-12 text-white">
                    <h3>Meal not found.</h3>
                </div>
            `;
            return;
        }

        let ingredients = '';

        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`]?.trim();
            const measure = meal[`strMeasure${i}`]?.trim();

            if (ingredient) {
                ingredients += `
                    <li class="alert alert-info m-2 p-2">
                        ${escapeHTML(measure)} ${escapeHTML(ingredient)}
                    </li>
                `;
            }
        }

        resultsRow.innerHTML = `
            <div class="col-md-4 text-white">
                <img
                    src="${escapeHTML(meal.strMealThumb)}"
                    class="w-100 rounded-3"
                    alt="${escapeHTML(meal.strMeal)}"
                >

                <h2 class="mt-3">${escapeHTML(meal.strMeal)}</h2>
            </div>

            <div class="col-md-8 text-white">
                <h2>Instructions</h2>

                <p>${escapeHTML(meal.strInstructions)}</p>

                <h3>Area: ${escapeHTML(meal.strArea)}</h3>

                <h3>Category: ${escapeHTML(meal.strCategory)}</h3>

                <h3>Recipes:</h3>

                <ul class="list-unstyled d-flex flex-wrap">
                    ${ingredients}
                </ul>

                <h3>Tags:</h3>

                <p>${escapeHTML(meal.strTags || 'No Tags')}</p>

                ${
                    meal.strSource
                    ? `<a href="${escapeHTML(meal.strSource)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-success me-2">
                        Source
                    </a>`
                    : ''
                }

                ${
                    meal.strYoutube
                    ? `<a href="${escapeHTML(meal.strYoutube)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-danger">
                        YouTube
                    </a>`
                    : ''
                }
            </div>
        `;

    } catch (error) {
        console.log(error);

        resultsRow.innerHTML = `
            <div class="col-12 text-white">
                <h3>Something went wrong while loading meal details.</h3>
            </div>
        `;
    }
}

// ================= AREA =================

async function getArea() {
    clearInputs();
    showLoading();

    try {
        const response = await fetch(`${API}/list.php?a=list`);

        if (!response.ok) {
            throw new Error('Failed to load areas');
        }

        const data = await response.json();

        const areas = Array.isArray(data.meals)
            ? data.meals
            : [];

        resultsRow.innerHTML = '';

        if (areas.length === 0) {
            resultsRow.innerHTML = `
                <div class="col-12 text-center text-white">
                    <h3>No Areas Found</h3>
                </div>
            `;
            return;
        }

        areas.forEach(area => {
            resultsRow.innerHTML += `
                <div class="col-md-6 col-lg-3">
                    <div class="text-center text-white p-3"
                        role="button"
                        data-area="${escapeHTML(area.strArea)}">

                        <i class="fa-solid fa-house-laptop fa-4x"></i>

                        <h3 class="mt-2">
                            ${escapeHTML(area.strArea)}
                        </h3>

                    </div>
                </div>
            `;
        });

        resultsRow.querySelectorAll('[data-area]').forEach(card => {
            card.addEventListener('click', () => {
                getMealsByArea(card.dataset.area);
            });
        });

    } catch (error) {
        console.log(error);

        resultsRow.innerHTML = `
            <div class="col-12 text-center text-white">
                <h3>Failed to load areas.</h3>
            </div>
        `;
    }
}

// ================= MEALS BY AREA =================

async function getMealsByArea(area) {
    clearInputs();
    showLoading();

    try {
        const response = await fetch(
            `${API}/filter.php?a=${encodeURIComponent(area)}`
        );

        if (!response.ok) {
            throw new Error('Failed to fetch meals');
        }

        const data = await response.json();

        console.log('Selected Area:', area);
        console.log('API Response:', data);

        if (!Array.isArray(data.meals) || data.meals.length === 0) {
            resultsRow.innerHTML = `
                <div class="col-12 text-center text-white">
                    <h3>No Meals Found</h3>
                </div>
            `;
            return;
        }

        displayMeals(data.meals);

    } catch (error) {
        console.log(error);

        resultsRow.innerHTML = `
            <div class="col-12 text-center text-white">
                <h3>Something went wrong</h3>
            </div>
        `;
    }
}

// ================= INGREDIENTS =================

async function getIngredients() {
    clearInputs();
    showLoading();

    try {
        const response = await fetch(`${API}/list.php?i=list`);

        if (!response.ok) {
            throw new Error('Failed to load ingredients');
        }

        const data = await response.json();

        const ingredients = Array.isArray(data.meals)
            ? data.meals
            : [];

        resultsRow.innerHTML = '';

        if (ingredients.length === 0) {
            resultsRow.innerHTML = `
                <div class="col-12 text-center text-white">
                    <h3>No Ingredients Found</h3>
                </div>
            `;
            return;
        }

        ingredients.slice(0, 20).forEach(item => {
            resultsRow.innerHTML += `
                <div class="col-md-6 col-lg-3">
                    <div class="text-center text-white p-3"
                        role="button"
                        data-ingredient="${escapeHTML(item.strIngredient)}">

                        <i class="fa-solid fa-drumstick-bite fa-4x"></i>

                        <h3 class="mt-2">
                            ${escapeHTML(item.strIngredient)}
                        </h3>

                    </div>
                </div>
            `;
        });

        resultsRow.querySelectorAll('[data-ingredient]').forEach(card => {
            card.addEventListener('click', () => {
                getMealsByIngredient(card.dataset.ingredient);
            });
        });

    } catch (error) {
        console.log(error);

        resultsRow.innerHTML = `
            <div class="col-12 text-center text-white">
                <h3>Failed to load ingredients.</h3>
            </div>
        `;
    }
}

// ================= MEALS BY INGREDIENT =================

async function getMealsByIngredient(ingredient) {
    clearInputs();
    showLoading();

    try {
        const response = await fetch(
            `${API}/filter.php?i=${encodeURIComponent(ingredient)}`
        );

        if (!response.ok) {
            throw new Error('Failed to load meals');
        }

        const data = await response.json();

        displayMeals(data.meals);

    } catch (error) {
        console.log(error);

        resultsRow.innerHTML = `
            <div class="col-12 text-center text-white">
                <h3>Something went wrong</h3>
            </div>
        `;
    }
}

// ================= CONTACT US =================

const formHTML = `
    <div class="col-md-6">
        <input
            type="text"
            id="nameInput"
            class="form-control mb-3"
            placeholder="Enter Your Name"
        >

        <div id="nameAlert" class="alert alert-danger d-none">
            Enter a valid name.
        </div>
    </div>

    <div class="col-md-6">
        <input
            type="email"
            id="emailInput"
            class="form-control mb-3"
            placeholder="Enter Your Email"
        >

        <div id="emailAlert" class="alert alert-danger d-none">
            Enter a valid email.
        </div>
    </div>

    <div class="col-md-6">
        <input
            type="tel"
            id="phoneInput"
            class="form-control mb-3"
            placeholder="Enter Your Phone"
        >

        <div id="phoneAlert" class="alert alert-danger d-none">
            Enter a valid Egyptian phone number.
        </div>
    </div>

    <div class="col-md-6">
        <input
            type="number"
            id="ageInput"
            class="form-control mb-3"
            placeholder="Enter Your Age"
        >

        <div id="ageAlert" class="alert alert-danger d-none">
            Enter a valid age.
        </div>
    </div>

    <div class="col-md-6">
        <input
            type="password"
            id="passwordInput"
            class="form-control mb-3"
            placeholder="Enter Your Password"
        >

        <div id="passwordAlert" class="alert alert-danger d-none">
            Password must be at least 8 characters.
        </div>
    </div>

    <div class="col-md-6">
        <input
            type="password"
            id="repasswordInput"
            class="form-control mb-3"
            placeholder="Re-enter Your Password"
        >

        <div id="repasswordAlert" class="alert alert-danger d-none">
            Passwords do not match.
        </div>
    </div>

    <div class="col-12 text-center">
        <button
            type="button"
            id="submitBtn"
            class="btn btn-outline-danger px-4"
            disabled
        >
            Submit
        </button>
    </div>
`;

function showContactForm() {
    clearInputs();

    inputsRow.innerHTML = formHTML;

    initContactForm();
}

function initContactForm() {
    const nameInput = document.getElementById('nameInput');
    const emailInput = document.getElementById('emailInput');
    const phoneInput = document.getElementById('phoneInput');
    const ageInput = document.getElementById('ageInput');
    const passwordInput = document.getElementById('passwordInput');
    const repasswordInput = document.getElementById('repasswordInput');
    const submitBtn = document.getElementById('submitBtn');

    const nameRegex = /^[a-zA-Z ]{3,}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^01[0125][0-9]{8}$/;
    const ageRegex = /^(1[6-9]|[2-9][0-9])$/;
    const passwordRegex = /^.{8,}$/;

    function validateInput(input, regex, alertId) {
        const alertElement = document.getElementById(alertId);
        const valid = regex.test(input.value.trim());

        alertElement.classList.toggle('d-none', valid);

        return valid;
    }

    function validatePasswordMatch() {
        const alertElement = document.getElementById('repasswordAlert');

        const valid =
            repasswordInput.value.length > 0 &&
            repasswordInput.value === passwordInput.value;

        alertElement.classList.toggle('d-none', valid);

        return valid;
    }

    function checkAllInputs() {
        const validName = nameRegex.test(nameInput.value.trim());
        const validEmail = emailRegex.test(emailInput.value.trim());
        const validPhone = phoneRegex.test(phoneInput.value.trim());
        const validAge = ageRegex.test(ageInput.value.trim());
        const validPassword = passwordRegex.test(passwordInput.value);

        const validRepassword =
            repasswordInput.value.length > 0 &&
            repasswordInput.value === passwordInput.value;

        submitBtn.disabled = !(
            validName &&
            validEmail &&
            validPhone &&
            validAge &&
            validPassword &&
            validRepassword
        );
    }

    nameInput.addEventListener('input', () => {
        validateInput(nameInput, nameRegex, 'nameAlert');
        checkAllInputs();
    });

    emailInput.addEventListener('input', () => {
        validateInput(emailInput, emailRegex, 'emailAlert');
        checkAllInputs();
    });

    phoneInput.addEventListener('input', () => {
        validateInput(phoneInput, phoneRegex, 'phoneAlert');
        checkAllInputs();
    });

    ageInput.addEventListener('input', () => {
        validateInput(ageInput, ageRegex, 'ageAlert');
        checkAllInputs();
    });

    passwordInput.addEventListener('input', () => {
        validateInput(passwordInput, passwordRegex, 'passwordAlert');
        validatePasswordMatch();
        checkAllInputs();
    });

    repasswordInput.addEventListener('input', () => {
        validatePasswordMatch();
        checkAllInputs();
    });

    submitBtn.addEventListener('click', () => {
        alert('Your information is valid!');

        nameInput.value = '';
        emailInput.value = '';
        phoneInput.value = '';
        ageInput.value = '';
        passwordInput.value = '';
        repasswordInput.value = '';

        document.querySelectorAll('.alert').forEach(alertElement => {
            alertElement.classList.add('d-none');
        });

        submitBtn.disabled = true;
    });
}

// ================= NAVIGATION =================

searchBtn.addEventListener('click', showSearchInputs);

categoriesBtn.addEventListener('click', getCategories);

areaBtn.addEventListener('click', getArea);

ingredientsBtn.addEventListener('click', getIngredients);

contactBtn.addEventListener('click', showContactForm);

// ================= START APP =================

getCategories();
