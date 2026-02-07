const fs = require('fs').promises;
const path = require('path');

class CartManager {
    constructor() {
        this.cartsFilePath = path.join(__dirname, '../../data/carts.json');
    }

    async getCarts() {
        try {
            const data = await fs.readFile(this.cartsFilePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    }

    async createCart() {
        const carts = await this.getCarts();

        // Generar ID
        const newId = carts.length > 0 ? Math.max(...carts.map(c => c.id)) + 1 : 1;

        const newCart = {
            id: newId,
            products: []
        };

        carts.push(newCart);
        await fs.writeFile(this.cartsFilePath, JSON.stringify(carts, null, 2));
        return newCart;
    }

    async getCartById(id) {
        const carts = await this.getCarts();
        const cart = carts.find(c => c.id === id);
        if (!cart) {
            throw new Error('Carrito no encontrado');
        }
        return cart;
    }

    async addProductToCart(cartId, productId) {
        const carts = await this.getCarts();
        const cartIndex = carts.findIndex(c => c.id === cartId);

        if (cartIndex === -1) {
            throw new Error('Carrito no encontrado');
        }

        const cart = carts[cartIndex];
        const existingProductIndex = cart.products.findIndex(p => p.product === productId);

        if (existingProductIndex !== -1) {
            // El producto existe, incrementar cantidad
            cart.products[existingProductIndex].quantity += 1;
        } else {
            // El producto no existe, agregar nuevo
            cart.products.push({
                product: productId,
                quantity: 1
            });
        }

        carts[cartIndex] = cart;
        await fs.writeFile(this.cartsFilePath, JSON.stringify(carts, null, 2));
        return cart;
    }
}

module.exports = CartManager;
