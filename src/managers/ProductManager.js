const fs = require('fs').promises;
const path = require('path');

class ProductManager {
    constructor() {
        this.productsFilePath = path.join(__dirname, '../../data/products.json');
    }

    async getProducts() {
        try {
            const data = await fs.readFile(this.productsFilePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            // Si el archivo no existe o está vacío, retorna un array vacío
            return [];
        }
    }

    async getProductById(id) {
        const products = await this.getProducts();
        const product = products.find(p => p.id === id);
        if (!product) {
            throw new Error('Producto no encontrado');
        }
        return product;
    }

    async addProduct(productData) {
        const products = await this.getProducts();

        // Validación básica
        if (!productData.title || !productData.description || !productData.code || !productData.price || !productData.stock || !productData.category) {
            throw new Error('Todos los campos son obligatorios excepto thumbnails');
        }

        // Generar ID
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;

        const newProduct = {
            id: newId,
            status: productData.status ?? true,
            thumbnails: productData.thumbnails || [],
            ...productData
        };

        products.push(newProduct);
        await fs.writeFile(this.productsFilePath, JSON.stringify(products, null, 2));
        return newProduct;
    }

    async updateProduct(id, updates) {
        const products = await this.getProducts();
        const index = products.findIndex(p => p.id === id);

        if (index === -1) {
            throw new Error('Producto no encontrado');
        }

        // Prevenir actualización del ID
        const { id: _, ...safeUpdates } = updates;

        products[index] = { ...products[index], ...safeUpdates };
        await fs.writeFile(this.productsFilePath, JSON.stringify(products, null, 2));
        return products[index];
    }

    async deleteProduct(id) {
        const products = await this.getProducts();
        const index = products.findIndex(p => p.id === id);

        if (index === -1) {
            throw new Error('Producto no encontrado');
        }

        products.splice(index, 1);
        await fs.writeFile(this.productsFilePath, JSON.stringify(products, null, 2));
        return true;
    }
}

module.exports = ProductManager;
