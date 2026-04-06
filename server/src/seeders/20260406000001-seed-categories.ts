import { QueryInterface } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const categories = [
      { id: uuidv4(), name: 'Food & Dining', icon: '🍔', color: '#ffcc00', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Transportation', icon: '🚗', color: '#3399ff', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Shopping', icon: '🛍️', color: '#ff6699', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Entertainment', icon: '🎬', color: '#cc66ff', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Health & Fitness', icon: '💪', color: '#00cc66', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Home & Utilities', icon: '🏠', color: '#ff9933', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Travel', icon: '✈️', color: '#00cccc', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Education', icon: '📚', color: '#999966', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Subscriptions', icon: '🔄', color: '#666699', userId: null, createdAt: new Date(), updatedAt: new Date() },
      { id: uuidv4(), name: 'Other', icon: '📦', color: '#999999', userId: null, createdAt: new Date(), updatedAt: new Date() },
    ];

    await queryInterface.bulkInsert('categories', categories, {});
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.bulkDelete('categories', { userId: null }, {});
  },
};
