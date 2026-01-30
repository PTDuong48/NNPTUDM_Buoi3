// Global variables
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
let itemsPerPage = 10;

// DOM Elements
const productTableBody = document.getElementById('productTableBody');
const searchInput = document.getElementById('searchInput');
const itemsPerPageSelect = document.getElementById('itemsPerPage');
const paginationContainer = document.getElementById('pagination');
const loadingIndicator = document.getElementById('loading');

// Sort buttons
const sortPriceAsc = document.getElementById('sortPriceAsc');
const sortPriceDesc = document.getElementById('sortPriceDesc');
const sortNameAsc = document.getElementById('sortNameAsc');
const sortNameDesc = document.getElementById('sortNameDesc');

// Fetch all products from API
async function getAllProducts() {
    try {
        loadingIndicator.classList.add('show');
        const response = await fetch('https://api.escuelajs.co/api/v1/products');
        
        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }
        
        const data = await response.json();
        allProducts = data;
        filteredProducts = [...allProducts];
        
        loadingIndicator.classList.remove('show');
        renderProducts();
        renderPagination();
    } catch (error) {
        console.error('Error fetching products:', error);
        loadingIndicator.textContent = 'Lỗi khi tải dữ liệu. Vui lòng thử lại!';
        loadingIndicator.classList.add('show');
    }
}

// Render products to table
function renderProducts() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);
    
    if (productsToShow.length === 0) {
        productTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px;">
                    Không tìm thấy sản phẩm nào
                </td>
            </tr>
        `;
        return;
    }
    
    productTableBody.innerHTML = productsToShow.map(product => {
        // Get the first image or use a placeholder
        const imageUrl = product.images && product.images.length > 0 
            ? product.images[0].replace(/["\[\]]/g, '') 
            : 'https://via.placeholder.com/100';
        
        return `
            <tr>
                <td>${product.id}</td>
                <td>
                    <img 
                        src="${imageUrl}" 
                        alt="${product.title}" 
                        class="product-image"
                        onerror="this.src='https://via.placeholder.com/100?text=No+Image'"
                    >
                </td>
                <td class="product-title">${product.title}</td>
                <td class="product-price">$${product.price}</td>
                <td class="product-description">${product.description}</td>
                <td>
                    <span class="product-category">
                        ${product.category?.name || 'N/A'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

// Render pagination buttons
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <button 
            onclick="changePage(${currentPage - 1})" 
            ${currentPage === 1 ? 'disabled' : ''}
        >
            ← Trước
        </button>
    `;
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    if (startPage > 1) {
        paginationHTML += `<button onclick="changePage(1)">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<button disabled>...</button>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button 
                onclick="changePage(${i})" 
                class="${i === currentPage ? 'active' : ''}"
            >
                ${i}
            </button>
        `;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHTML += `<button disabled>...</button>`;
        }
        paginationHTML += `<button onclick="changePage(${totalPages})">${totalPages}</button>`;
    }
    
    // Next button
    paginationHTML += `
        <button 
            onclick="changePage(${currentPage + 1})" 
            ${currentPage === totalPages ? 'disabled' : ''}
        >
            Sau →
        </button>
    `;
    
    paginationContainer.innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    renderProducts();
    renderPagination();
    
    // Scroll to top of table
    document.querySelector('.table-container').scrollIntoView({ behavior: 'smooth' });
}

// Search products by title
function searchProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    filteredProducts = allProducts.filter(product => 
        product.title.toLowerCase().includes(searchTerm)
    );
    
    currentPage = 1; // Reset to first page
    renderProducts();
    renderPagination();
}

// Sort products by price (ascending)
function sortByPriceAsc() {
    filteredProducts.sort((a, b) => a.price - b.price);
    currentPage = 1;
    renderProducts();
    renderPagination();
}

// Sort products by price (descending)
function sortByPriceDesc() {
    filteredProducts.sort((a, b) => b.price - a.price);
    currentPage = 1;
    renderProducts();
    renderPagination();
}

// Sort products by name (A-Z)
function sortByNameAsc() {
    filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
    currentPage = 1;
    renderProducts();
    renderPagination();
}

// Sort products by name (Z-A)
function sortByNameDesc() {
    filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
    currentPage = 1;
    renderProducts();
    renderPagination();
}

// Change items per page
function changeItemsPerPage() {
    itemsPerPage = parseInt(itemsPerPageSelect.value);
    currentPage = 1; // Reset to first page
    renderProducts();
    renderPagination();
}

// Event Listeners
searchInput.addEventListener('input', searchProducts);
itemsPerPageSelect.addEventListener('change', changeItemsPerPage);
sortPriceAsc.addEventListener('click', sortByPriceAsc);
sortPriceDesc.addEventListener('click', sortByPriceDesc);
sortNameAsc.addEventListener('click', sortByNameAsc);
sortNameDesc.addEventListener('click', sortByNameDesc);

// Initialize app
getAllProducts();
