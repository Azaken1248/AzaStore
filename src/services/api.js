const BASE_URL = 'https://dummyjson.com/products';


async function handleResponse(response) {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
}


export async function fetchAllProducts() {
    try {
        const res = await fetch(BASE_URL);
        return await handleResponse(res);
    } catch (error) {
        console.error('Error fetching all products:', error);
        throw error;
    }
}

export async function fetchProductById(id) {
    try {
        const res = await fetch(`${BASE_URL}/${id}`);
        return await handleResponse(res);
    } catch (error) {
        console.error(`Error fetching product with id ${id}:`, error);
        throw error;
    }
}


export async function searchProducts(query, { limit = 12, skip = 0 } = {}) {
    try {
        const url = new URL(`${BASE_URL}/search`);
        url.searchParams.append('q', query);
        if (limit !== undefined) url.searchParams.append('limit', limit);
        if (skip !== undefined) url.searchParams.append('skip', skip);

        const res = await fetch(url.toString());
        return await handleResponse(res);
    } catch (error) {
        console.error(`Error searching products with query "${query}":`, error);
        throw error;
    }
}


export async function fetchProductsWithParams({ limit = 30, skip = 0, select = '', sortBy = '', order = '' } = {}) {
    try {
        const url = new URL(BASE_URL);
        
        if (limit !== undefined) url.searchParams.append('limit', limit);
        if (skip !== undefined) url.searchParams.append('skip', skip);
        if (select) url.searchParams.append('select', select);
        if (sortBy) url.searchParams.append('sortBy', sortBy);
        if (order) url.searchParams.append('order', order);

        const res = await fetch(url.toString());
        return await handleResponse(res);
    } catch (error) {
        console.error('Error fetching products with params:', error);
        throw error;
    }
}

export async function fetchAllCategories() {
    try {
        const res = await fetch(`${BASE_URL}/categories`);
        return await handleResponse(res);
    } catch (error) {
        console.error('Error fetching categories:', error);
        throw error;
    }
}

export async function fetchCategoryList() {
    try {
        const res = await fetch(`${BASE_URL}/category-list`);
        return await handleResponse(res);
    } catch (error) {
        console.error('Error fetching category list:', error);
        throw error;
    }
}

export async function fetchProductsByCategory(category, { limit = 12, skip = 0 } = {}) {
    try {
        const url = new URL(`${BASE_URL}/category/${category}`);
        if (limit !== undefined) url.searchParams.append('limit', limit);
        if (skip !== undefined) url.searchParams.append('skip', skip);

        const res = await fetch(url.toString());
        return await handleResponse(res);
    } catch (error) {
        console.error(`Error fetching products in category ${category}:`, error);
        throw error;
    }
}