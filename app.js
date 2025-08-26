// Global Variables
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let currentSection = 'dashboard';
let sortOrder = 'desc';
let sortBy = 'date';
let charts = {};

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Show loading screen
    showLoading();
    
    setTimeout(() => {
        hideLoading();
        
        if (currentUser) {
            showMainApp();
            initializeMainApp();
        } else {
            showLoginScreen();
        }
    }, 1500);
}

function showLoading() {
    document.getElementById('loadingScreen').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingScreen').classList.remove('active');
}

function showLoginScreen() {
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('mainApp').classList.remove('active');
}

function showMainApp() {
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('mainApp').classList.add('active');
}

// Authentication Functions
function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        showToast('Barcha maydonlarni to\'ldiring!', 'error');
        return;
    }
    
    // Simple authentication (in real app, this would be server-side)
    if (username === 'admin' && password === 'admin123') {
        currentUser = {
            id: 1,
            username: username,
            name: 'Administrator',
            role: 'admin'
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showToast('Muvaffaqiyatli kirildi!', 'success');
        
        setTimeout(() => {
            showMainApp();
            initializeMainApp();
        }, 1000);
    } else {
        showToast('Noto\'g\'ri foydalanuvchi nomi yoki parol!', 'error');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showToast('Tizimdan chiqildi!', 'success');
    
    setTimeout(() => {
        showLoginScreen();
        // Clear forms
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    }, 1000);
}

function forgotPassword() {
    showToast('Parolni tiklash uchun admin bilan bog\'laning!', 'error');
}

// Main App Functions
function initializeMainApp() {
    setCurrentDate();
    updateStats();
    loadRecentTransactions();
    loadExpensesList();
    initializeCharts();
    loadDataLists();
    updateFilters();
    
    // Set default section
    showDashboard();
}

function setCurrentDate() {
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        if (input.id === 'purchaseDate' || input.id === 'modalPurchaseDate') {
            input.value = today;
        }
    });
}

// Navigation Functions
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.querySelector(`[onclick="show${sectionId.charAt(0).toUpperCase() + sectionId.slice(1).replace('Section', '')}()"]`)?.classList.add('active');
    
    currentSection = sectionId;
}

function showDashboard() {
    showSection('dashboardSection');
    updateStats();
    loadRecentTransactions();
    updateDashboardCharts();
}

function showExpenses() {
    showSection('expensesSection');
    loadExpensesList();
}

function showReports() {
    showSection('reportsSection');
    updateFilters();
}

function showAnalytics() {
    showSection('analyticsSection');
    updateAnalyticsCharts();
}

function showCompanies() {
    showToast('Kompaniyalar bo\'limi ishlab chiqilmoqda...', 'error');
}

function showProducts() {
    showToast('Mahsulotlar bo\'limi ishlab chiqilmoqda...', 'error');
}

function showExport() {
    showToast('Eksport bo\'limi ishlab chiqilmoqda...', 'error');
}

// Theme Functions
function toggleTheme() {
    const body = document.body;
    const themeIcon = document.querySelector('.theme-toggle i');
    
    if (body.classList.contains('dark-mode')) {
        body.classList.remove('dark-mode');
        themeIcon.className = 'fas fa-moon';
        localStorage.setItem('theme', 'light');
    } else {
        body.classList.add('dark-mode');
        themeIcon.className = 'fas fa-sun';
        localStorage.setItem('theme', 'dark');
    }
}

// Load saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        document.querySelector('.theme-toggle i').className = 'fas fa-sun';
    }
}

// User Menu Functions
function toggleUserMenu() {
    document.querySelector('.user-dropdown').classList.toggle('active');
}

function showProfile() {
    showToast('Profil bo\'limi ishlab chiqilmoqda...', 'error');
}

function showSettings() {
    showToast('Sozlamalar bo\'limi ishlab chiqilmoqda...', 'error');
}

// Statistics Functions
function updateStats() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // Today's expenses
    const todayExpenses = expenses.filter(expense => expense.date === todayStr);
    const todayTotal = todayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // This week's expenses
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    
    const weekExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= weekStart && expenseDate <= weekEnd;
    });
    const weekTotal = weekExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // This month's expenses
    const monthExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === today.getMonth() && 
               expenseDate.getFullYear() === today.getFullYear();
    });
    const monthTotal = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // Total expenses
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // Update UI
    document.getElementById('todayExpense').textContent = formatCurrency(todayTotal);
    document.getElementById('weekExpense').textContent = formatCurrency(weekTotal);
    document.getElementById('monthExpense').textContent = formatCurrency(monthTotal);
    document.getElementById('totalExpense').textContent = formatCurrency(total);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('uz-UZ').format(amount) + ' so\'m';
}

// Recent Transactions Functions
function loadRecentTransactions() {
    const recentExpenses = expenses
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    
    const container = document.getElementById('recentTransactionsList');
    
    if (recentExpenses.length === 0) {
        container.innerHTML = '<div class="text-center" style="padding: 2rem; color: var(--text-muted);">Hozircha xaridlar yo\'q</div>';
        return;
    }
    
    container.innerHTML = recentExpenses.map(expense => `
        <div class="transaction-item">
            <div class="transaction-icon">
                <i class="fas fa-${getCategoryIcon(expense.category)}"></i>
            </div>
            <div class="transaction-details">
                <div class="transaction-company">${expense.company}</div>
                <div class="transaction-product">${expense.product}</div>
            </div>
            <div>
                <div class="transaction-amount">${formatCurrency(expense.amount)}</div>
                <div class="transaction-date">${formatDate(expense.date)}</div>
            </div>
        </div>
    `).join('');
}

function getCategoryIcon(category) {
    const icons = {
        'Sement': 'cube',
        'G\'isht': 'th-large',
        'Temir': 'industry',
        'Taxta': 'tree',
        'Bo\'yoq': 'palette',
        'Boshqa': 'box'
    };
    return icons[category] || 'box';
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('uz-UZ');
}

// Modal Functions
function openAddModal() {
    document.getElementById('addModal').classList.add('active');
    setCurrentDate();
}

function closeAddModal() {
    document.getElementById('addModal').classList.remove('active');
    clearModalForm();
}

function clearModalForm() {
    document.getElementById('modalCompanyName').value = '';
    document.getElementById('modalProductName').value = '';
    document.getElementById('modalQuantity').value = '';
    document.getElementById('modalAmount').value = '';
    document.getElementById('modalNotes').value = '';
    setCurrentDate();
}

// Expense Functions
function addCommonProduct(productName) {
    document.getElementById('modalProductName').value = productName;
    openAddModal();
}

function saveModalExpense() {
    const company = document.getElementById('modalCompanyName').value;
    const product = document.getElementById('modalProductName').value;
    const quantity = parseFloat(document.getElementById('modalQuantity').value) || 1;
    const amount = parseFloat(document.getElementById('modalAmount').value);
    const date = document.getElementById('modalPurchaseDate').value;
    const notes = document.getElementById('modalNotes').value;
    
    if (!company || !product || !amount || !date) {
        showToast('Barcha majburiy maydonlarni to\'ldiring!', 'error');
        return;
    }
    
    if (amount <= 0) {
        showToast('Summa 0 dan katta bo\'lishi kerak!', 'error');
        return;
    }
    
    const expense = {
        id: Date.now(),
        company: company,
        product: product,
        quantity: quantity,
        amount: amount,
        date: date,
        notes: notes,
        category: getCategoryFromProduct(product),
        createdAt: new Date().toISOString()
    };
    
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    closeAddModal();
    showToast('Xarid muvaffaqiyatli qo\'shildi!', 'success');
    
    updateStats();
    loadRecentTransactions();
    loadExpensesList();
    loadDataLists();
}

function saveExpense() {
    const company = document.getElementById('companyName').value;
    const product = document.getElementById('productName').value;
    const quantity = parseFloat(document.getElementById('quantity').value) || 1;
    const amount = parseFloat(document.getElementById('amount').value);
    const date = document.getElementById('purchaseDate').value;
    const category = document.getElementById('category').value;
    const notes = document.getElementById('notes').value;
    
    if (!company || !product || !amount || !date) {
        showToast('Barcha majburiy maydonlarni to\'ldiring!', 'error');
        return;
    }
    
    if (amount <= 0) {
        showToast('Summa 0 dan katta bo\'lishi kerak!', 'error');
        return;
    }
    
    const expense = {
        id: Date.now(),
        company: company,
        product: product,
        quantity: quantity,
        amount: amount,
        date: date,
        category: category || getCategoryFromProduct(product),
        notes: notes,
        createdAt: new Date().toISOString()
    };
    
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    clearForm();
    showToast('Xarid muvaffaqiyatli qo\'shildi!', 'success');
    
    updateStats();
    loadRecentTransactions();
    loadExpensesList();
    loadDataLists();
}

function clearForm() {
    document.getElementById('companyName').value = '';
    document.getElementById('productName').value = '';
    document.getElementById('quantity').value = '';
    document.getElementById('amount').value = '';
    document.getElementById('category').value = '';
    document.getElementById('notes').value = '';
    setCurrentDate();
}

function getCategoryFromProduct(product) {
    const productLower = product.toLowerCase();
    
    if (productLower.includes('sement')) return 'Sement';
    if (productLower.includes('g\'isht') || productLower.includes('gisht')) return 'G\'isht';
    if (productLower.includes('temir')) return 'Temir';
    if (productLower.includes('taxta')) return 'Taxta';
    if (productLower.includes('bo\'yoq') || productLower.includes('boyoq')) return 'Bo\'yoq';
    
    return 'Boshqa';
}

// Expense List Functions
function loadExpensesList() {
    let sortedExpenses = [...expenses];
    
    // Sort expenses
    sortedExpenses.sort((a, b) => {
        let comparison = 0;
        
        switch (sortBy) {
            case 'date':
                comparison = new Date(a.date) - new Date(b.date);
                break;
            case 'amount':
                comparison = a.amount - b.amount;
                break;
            case 'company':
                comparison = a.company.localeCompare(b.company);
                break;
            default:
                comparison = new Date(a.createdAt) - new Date(b.createdAt);
        }
        
        return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    const container = document.getElementById('expensesList');
    
    if (sortedExpenses.length === 0) {
        container.innerHTML = '<div class="text-center" style="padding: 2rem; color: var(--text-muted);">Hozircha xaridlar yo\'q</div>';
        return;
    }
    
    container.innerHTML = sortedExpenses.map(expense => `
        <div class="expense-item">
            <div class="expense-info">
                <div class="expense-company">${expense.company}</div>
                <div class="expense-product">${expense.product} ${expense.quantity ? '(' + expense.quantity + ' dona)' : ''}</div>
                <div class="expense-date">${formatDate(expense.date)}</div>
                ${expense.notes ? `<div class="expense-notes" style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem;">${expense.notes}</div>` : ''}
            </div>
            <div class="expense-amount">${formatCurrency(expense.amount)}</div>
            <div class="expense-actions">
                <button class="action-btn" onclick="editExpense(${expense.id})" title="Tahrirlash">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" onclick="deleteExpense(${expense.id})" title="O'chirish">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function sortExpenses() {
    sortBy = document.getElementById('sortBy').value;
    loadExpensesList();
}

function toggleSortOrder() {
    sortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    const icon = document.getElementById('sortIcon');
    icon.className = sortOrder === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
    loadExpensesList();
}

function editExpense(id) {
    showToast('Tahrirlash funksiyasi ishlab chiqilmoqda...', 'error');
}

function deleteExpense(id) {
    const expense = expenses.find(e => e.id === id);
    if (!expense) return;
    
    showConfirm(
        `"${expense.product}" xaridini o'chirishni tasdiqlaysizmi?`,
        () => {
            expenses = expenses.filter(e => e.id !== id);
            localStorage.setItem('expenses', JSON.stringify(expenses));
            
            showToast('Xarid o\'chirildi!', 'success');
            updateStats();
            loadRecentTransactions();
            loadExpensesList();
        }
    );
}

// Data Lists Functions
function loadDataLists() {
    const companies = [...new Set(expenses.map(e => e.company))];
    const products = [...new Set(expenses.map(e => e.product))];
    
    // Update all company datalists
    document.querySelectorAll('#companies, #modalCompanies').forEach(datalist => {
        datalist.innerHTML = companies.map(company => 
            `<option value="${company}"></option>`
        ).join('');
    });
    
    // Update all product datalists
    document.querySelectorAll('#products, #modalProducts').forEach(datalist => {
        datalist.innerHTML = products.map(product => 
            `<option value="${product}"></option>`
        ).join('');
    });
}

// Search Functions
function globalSearch() {
    const query = document.getElementById('globalSearch').value.toLowerCase();
    
    if (query.length < 2) return;
    
    const results = expenses.filter(expense => 
        expense.company.toLowerCase().includes(query) ||
        expense.product.toLowerCase().includes(query) ||
        expense.notes.toLowerCase().includes(query)
    );
    
    if (results.length > 0) {
        showToast(`${results.length} ta natija topildi`, 'success');
        // You could show results in a dropdown or modal here
    }
}

// Reports Functions
function updateFilters() {
    const companies = [...new Set(expenses.map(e => e.company))];
    const companyFilter = document.getElementById('companyFilter');
    
    companyFilter.innerHTML = '<option value="">Barchasi</option>' + 
        companies.map(company => `<option value="${company}">${company}</option>`).join('');
    
    // Set default date range (current month)
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    document.getElementById('startDate').value = firstDay.toISOString().split('T')[0];
    document.getElementById('endDate').value = lastDay.toISOString().split('T')[0];
}

function generateReport() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const companyFilter = document.getElementById('companyFilter').value;
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    if (!startDate || !endDate) {
        showToast('Boshlanish va tugash sanalarini kiriting!', 'error');
        return;
    }
    
    let filteredExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (expenseDate < start || expenseDate > end) return false;
        if (companyFilter && expense.company !== companyFilter) return false;
        if (categoryFilter && expense.category !== categoryFilter) return false;
        
        return true;
    });
    
    displayReportResults(filteredExpenses, startDate, endDate);
}

function displayReportResults(filteredExpenses, startDate, endDate) {
    const container = document.getElementById('reportsResults');
    const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    if (filteredExpenses.length === 0) {
        container.innerHTML = '<div class="text-center" style="padding: 2rem; color: var(--text-muted);">Belgilangan davr uchun ma\'lumot topilmadi</div>';
        return;
    }
    
    const groupedByCompany = filteredExpenses.reduce((acc, expense) => {
        if (!acc[expense.company]) {
            acc[expense.company] = { total: 0, count: 0 };
        }
        acc[expense.company].total += expense.amount;
        acc[expense.company].count += 1;
        return acc;
    }, {});
    
    const html = `
        <div class="report-header">
            <h3>Hisobot: ${formatDate(startDate)} - ${formatDate(endDate)}</h3>
            <div class="report-summary">
                <div class="summary-item">
                    <strong>Jami xaridlar:</strong> ${filteredExpenses.length} ta
                </div>
                <div class="summary-item">
                    <strong>Jami summa:</strong> ${formatCurrency(total)}
                </div>
                <div class="summary-item">
                    <strong>Kompaniyalar:</strong> ${Object.keys(groupedByCompany).length} ta
                </div>
            </div>
        </div>
        
        <div class="report-companies">
            <h4>Kompaniyalar bo'yicha:</h4>
            ${Object.entries(groupedByCompany)
                .sort(([,a], [,b]) => b.total - a.total)
                .map(([company, data]) => `
                    <div class="company-summary">
                        <div class="company-name">${company}</div>
                        <div class="company-stats">
                            <span>${data.count} ta xarid</span>
                            <strong>${formatCurrency(data.total)}</strong>
                        </div>
                    </div>
                `).join('')}
        </div>
        
        <div class="report-details">
            <h4>Barcha xaridlar:</h4>
            <div class="report-table">
                ${filteredExpenses.map(expense => `
                    <div class="report-row">
                        <div class="report-date">${formatDate(expense.date)}</div>
                        <div class="report-company">${expense.company}</div>
                        <div class="report-product">${expense.product}</div>
                        <div class="report-amount">${formatCurrency(expense.amount)}</div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <style>
            .report-header { margin-bottom: 2rem; }
            .report-summary { 
                display: grid; 
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
                gap: 1rem; 
                margin-top: 1rem; 
                padding: 1rem; 
                background: var(--bg-secondary); 
                border-radius: var(--radius-md); 
            }
            .summary-item { 
                padding: 0.5rem; 
                text-align: center; 
            }
            .company-summary { 
                display: flex; 
                justify-content: space-between; 
                padding: 0.75rem; 
                border-bottom: 1px solid var(--border-color); 
            }
            .company-stats { 
                display: flex; 
                align-items: center; 
                gap: 1rem; 
            }
            .report-table { 
                margin-top: 1rem; 
            }
            .report-row { 
                display: grid; 
                grid-template-columns: 100px 1fr 1fr 120px; 
                gap: 1rem; 
                padding: 0.75rem; 
                border-bottom: 1px solid var(--border-color); 
            }
            .report-amount { 
                font-weight: 600; 
                text-align: right; 
            }
        </style>
    `;
    
    container.innerHTML = html;
}

// Charts Functions
function initializeCharts() {
    // Monthly Chart
    const monthlyCtx = document.getElementById('monthlyChart')?.getContext('2d');
    if (monthlyCtx) {
        const monthlyData = getMonthlyData();
        charts.monthly = new Chart(monthlyCtx, {
            type: 'line',
            data: {
                labels: monthlyData.labels,
                datasets: [{
                    label: 'Oylik xarajatlar',
                    data: monthlyData.data,
                    borderColor: 'rgb(37, 99, 235)',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return new Intl.NumberFormat('uz-UZ').format(value);
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Companies Chart
    const companiesCtx = document.getElementById('companiesChart')?.getContext('2d');
    if (companiesCtx) {
        const companiesData = getCompaniesData();
        charts.companies = new Chart(companiesCtx, {
            type: 'doughnut',
            data: {
                labels: companiesData.labels,
                datasets: [{
                    data: companiesData.data,
                    backgroundColor: [
                        'rgb(37, 99, 235)',
                        'rgb(5, 150, 105)',
                        'rgb(220, 38, 38)',
                        'rgb(217, 119, 6)',
                        'rgb(139, 69, 19)',
                        'rgb(107, 114, 128)'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

function updateDashboardCharts() {
    // Update monthly chart
    if (charts.monthly) {
        const monthlyData = getMonthlyData();
        charts.monthly.data.labels = monthlyData.labels;
        charts.monthly.data.datasets[0].data = monthlyData.data;
        charts.monthly.update();
    }
    
    // Update companies chart
    if (charts.companies) {
        const companiesData = getCompaniesData();
        charts.companies.data.labels = companiesData.labels;
        charts.companies.data.datasets[0].data = companiesData.data;
        charts.companies.update();
    }
}

function updateAnalyticsCharts() {
    const containers = ['yearlyTrendChart', 'categoryChart', 'topCompaniesChart', 'weeklyChart'];
    
    containers.forEach(containerId => {
        const ctx = document.getElementById(containerId)?.getContext('2d');
        if (!ctx) return;
        
        // Destroy existing chart if exists
        if (charts[containerId]) {
            charts[containerId].destroy();
        }
        
        switch (containerId) {
            case 'yearlyTrendChart':
                charts[containerId] = createYearlyTrendChart(ctx);
                break;
            case 'categoryChart':
                charts[containerId] = createCategoryChart(ctx);
                break;
            case 'topCompaniesChart':
                charts[containerId] = createTopCompaniesChart(ctx);
                break;
            case 'weeklyChart':
                charts[containerId] = createWeeklyChart(ctx);
                break;
        }
    });
}

function getMonthlyData() {
    const months = [];
    const data = [];
    const currentDate = new Date();
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const monthName = date.toLocaleDateString('uz-UZ', { month: 'long' });
        months.push(monthName);
        
        const monthExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === date.getMonth() && 
                   expenseDate.getFullYear() === date.getFullYear();
        });
        
        const total = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        data.push(total);
    }
    
    return { labels: months, data: data };
}

function getCompaniesData() {
    const companiesMap = {};
    
    expenses.forEach(expense => {
        if (!companiesMap[expense.company]) {
            companiesMap[expense.company] = 0;
        }
        companiesMap[expense.company] += expense.amount;
    });
    
    const sorted = Object.entries(companiesMap)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 6);
    
    return {
        labels: sorted.map(([company]) => company),
        data: sorted.map(([,amount]) => amount)
    };
}

function createYearlyTrendChart(ctx) {
    const yearlyData = getYearlyData();
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: yearlyData.labels,
            datasets: [{
                label: 'Yillik xarajatlar',
                data: yearlyData.data,
                backgroundColor: 'rgba(37, 99, 235, 0.8)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function createCategoryChart(ctx) {
    const categoryData = getCategoryData();
    return new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categoryData.labels,
            datasets: [{
                data: categoryData.data,
                backgroundColor: [
                    'rgb(37, 99, 235)',
                    'rgb(5, 150, 105)',
                    'rgb(220, 38, 38)',
                    'rgb(217, 119, 6)',
                    'rgb(139, 69, 19)',
                    'rgb(107, 114, 128)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function createTopCompaniesChart(ctx) {
    const companiesData = getCompaniesData();
    return new Chart(ctx, {
        type: 'horizontalBar',
        data: {
            labels: companiesData.labels,
            datasets: [{
                label: 'Xarajatlar',
                data: companiesData.data,
                backgroundColor: 'rgba(5, 150, 105, 0.8)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });
}

function createWeeklyChart(ctx) {
    const weeklyData = getWeeklyData();
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: weeklyData.labels,
            datasets: [{
                label: 'Haftalik xarajatlar',
                data: weeklyData.data,
                borderColor: 'rgb(220, 38, 38)',
                backgroundColor: 'rgba(220, 38, 38, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function getYearlyData() {
    const years = [...new Set(expenses.map(expense => new Date(expense.date).getFullYear()))]
        .sort((a, b) => a - b);
    
    const data = years.map(year => {
        const yearExpenses = expenses.filter(expense => 
            new Date(expense.date).getFullYear() === year
        );
        return yearExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    });
    
    return { labels: years, data: data };
}

function getCategoryData() {
    const categories = {};
    
    expenses.forEach(expense => {
        const category = expense.category || 'Boshqa';
        if (!categories[category]) {
            categories[category] = 0;
        }
        categories[category] += expense.amount;
    });
    
    return {
        labels: Object.keys(categories),
        data: Object.values(categories)
    };
}

function getWeeklyData() {
    const weeks = [];
    const data = [];
    const currentDate = new Date();
    
    for (let i = 6; i >= 0; i--) {
        const weekStart = new Date(currentDate);
        weekStart.setDate(currentDate.getDate() - (i * 7) - currentDate.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        
        weeks.push(`${weekStart.getDate()}/${weekStart.getMonth() + 1}`);
        
        const weekExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate >= weekStart && expenseDate <= weekEnd;
        });
        
        const total = weekExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        data.push(total);
    }
    
    return { labels: weeks, data: data };
}

// Modal Functions
function showConfirm(message, onConfirm) {
    document.getElementById('confirmMessage').textContent = message;
    document.getElementById('confirmBtn').onclick = () => {
        onConfirm();
        closeConfirmModal();
    };
    document.getElementById('confirmModal').classList.add('active');
}

function closeConfirmModal() {
    document.getElementById('confirmModal').classList.remove('active');
}

// Toast Functions
function showToast(message, type = 'success') {
    const toast = document.getElementById(type + 'Toast');
    const messageSpan = toast.querySelector('span');
    
    messageSpan.textContent = message;
    toast.classList.add('active');
    
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

function closeToast(toastId) {
    document.getElementById(toastId).classList.remove('active');
}

// Password toggle
document.addEventListener('DOMContentLoaded', function() {
    const togglePassword = document.querySelector('.toggle-password');
    const passwordInput = document.getElementById('password');
    
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            const icon = this.querySelector('i');
            icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
        });
    }
});

// Close dropdowns when clicking outside
document.addEventListener('click', function(event) {
    const userMenu = document.querySelector('.user-menu');
    const dropdown = document.querySelector('.user-dropdown');
    
    if (userMenu && dropdown && !userMenu.contains(event.target)) {
        dropdown.classList.remove('active');
    }
});

// Initialize theme on load
document.addEventListener('DOMContentLoaded', loadTheme);

// Handle form submissions with Enter key
document.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        const activeElement = document.activeElement;
        
        if (activeElement.closest('#loginScreen')) {
            event.preventDefault();
            login();
        } else if (activeElement.closest('#addModal')) {
            event.preventDefault();
            saveModalExpense();
        }
    }
});

// Sample data for demonstration
function loadSampleData() {
    if (expenses.length === 0) {
        const sampleExpenses = [
            {
                id: 1,
                company: 'Qurilish Materiali',
                product: 'Sement 50kg',
                quantity: 10,
                amount: 500000,
                date: '2025-01-20',
                category: 'Sement',
                notes: 'Katta loyiha uchun',
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                company: 'G\'isht Zavodi',
                product: 'Qizil g\'isht',
                quantity: 1000,
                amount: 300000,
                date: '2025-01-19',
                category: 'G\'isht',
                notes: '',
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                company: 'Temir-Beton',
                product: 'Temir 12mm',
                quantity: 20,
                amount: 800000,
                date: '2025-01-18',
                category: 'Temir',
                notes: 'Chegirma 5%',
                createdAt: new Date().toISOString()
            }
        ];
        
        expenses = sampleExpenses;
        localStorage.setItem('expenses', JSON.stringify(expenses));
    }
}

// Load sample data on first visit
document.addEventListener('DOMContentLoaded', function() {
    loadSampleData();
});