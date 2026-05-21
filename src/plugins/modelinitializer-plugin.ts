import { Sequelize, Model, ModelStatic } from 'sequelize';
import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

// Import all models
import User from '../models/user.model';
import Profile from '../models/profile.model';
import Assessment from '../models/assessment.model';
import Result from '../models/result.model';
import Product from '../models/product.model';
import Cart from '../models/cart.model';
import Order from '../models/order.model';
import OrderItem from '../models/order-item.model';
import ChangeLogsModel from '../models/changelog-model';

declare module 'fastify' {
    interface FastifyInstance {
        models: {
           User: ModelStatic<User>;
           Profile: ModelStatic<Profile>;
           Assessment: ModelStatic<Assessment>;
           Result: ModelStatic<Result>;
           Product: ModelStatic<Product>;
           Cart: ModelStatic<Cart>;
           Order: ModelStatic<Order>;
           OrderItem: ModelStatic<OrderItem>;
           ChangeLogsModel: ModelStatic<ChangeLogsModel>;
        }
    }
}

// Model Initialization Plugin
const modelInitializationPlugin: FastifyPluginAsync = fp(async (fastify) => {
    // Ensure sequelize is available
    if (!fastify.sequelize) {
        throw new Error('Sequelize instance not found. Ensure sequelize plugin is registered first.');
    }
    
    // Initialize models
    const models = {
        User: User.initModel(fastify.sequelize),
        Profile: Profile.initModel(fastify.sequelize),
        Assessment: Assessment.initModel(fastify.sequelize),
        Result: Result.initModel(fastify.sequelize),
        Product: Product.initModel(fastify.sequelize),
        Cart: Cart.initModel(fastify.sequelize),
        Order: Order.initModel(fastify.sequelize),
        OrderItem: OrderItem.initModel(fastify.sequelize),
        ChangeLogsModel: ChangeLogsModel.initModel(fastify.sequelize),
    };

    fastify.decorate('models', models as {
        User: ModelStatic<User>;
        Profile: ModelStatic<Profile>;
        Assessment: ModelStatic<Assessment>;
        Result: ModelStatic<Result>;
        Product: ModelStatic<Product>;
        Cart: ModelStatic<Cart>;
        Order: ModelStatic<Order>;
        OrderItem: ModelStatic<OrderItem>;
        ChangeLogsModel: ModelStatic<ChangeLogsModel>;
    });

    const setupAssociations = (modelMap: typeof models) => {
        const { User, Profile, Assessment, Result, Product, Cart, Order, OrderItem } = modelMap;

        // User <-> Profile (One-to-One)
        User.hasOne(Profile, { foreignKey: 'user_id', as: 'profile' });
        Profile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

        // User <-> Assessment (One-to-Many)
        User.hasMany(Assessment, { foreignKey: 'user_id', as: 'assessments' });
        Assessment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

        // User <-> Result (One-to-Many)
        User.hasMany(Result, { foreignKey: 'user_id', as: 'results' });
        Result.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

        // Assessment <-> Result (One-to-One)
        Assessment.hasOne(Result, { foreignKey: 'assessment_id', as: 'result' });
        Result.belongsTo(Assessment, { foreignKey: 'assessment_id', as: 'assessment' });

        // User <-> Cart (One-to-Many)
        User.hasMany(Cart, { foreignKey: 'user_id', as: 'carts' });
        Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

        // Product <-> Cart (One-to-Many)
        Product.hasMany(Cart, { foreignKey: 'product_id', as: 'carts' });
        Cart.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

        // User <-> Order (One-to-Many)
        User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
        Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

        // Order <-> OrderItem (One-to-Many)
        Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
        OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

        // Product <-> OrderItem (One-to-Many)
        Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'order_items' });
        OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
    };

    // Call association setup
    setupAssociations(models);
    fastify.log.info('Models initialized successfully');
});

export default modelInitializationPlugin;
