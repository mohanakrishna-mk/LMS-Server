import { Router } from 'express';
import { asyncHandler } from '@shared/utils/asyncHandler';
import { auth, adminOnly } from '@shared/middleware/auth.middleware';
import Category from './category.model';
import { ApiError } from '@shared/utils/ApiError';
import { generateSlug } from '@shared/utils/helpers';
import { getCache, setCache, delCachePattern } from '@shared/database/redis';

const router = Router();
const CACHE_KEY = 'categories:all';

// List all categories (tree structure)
router.get('/', asyncHandler(async (_req, res) => {
  const cached = await getCache(CACHE_KEY);
  if (cached) return res.json(cached);

  const categories = await Category.findAll({
    where: { parentId: null },
    include: [{ model: Category, as: 'subcategories' }],
    order: [['sort_order', 'ASC'], ['name', 'ASC']],
  });

  await setCache(CACHE_KEY, categories, 3600); // 1 hour cache
  res.json(categories);
}));

// Get single category by slug
router.get('/:slug', asyncHandler(async (req, res) => {
  const category = await Category.findOne({
    where: { slug: req.params.slug },
    include: [{ model: Category, as: 'subcategories' }],
  });
  if (!category) throw ApiError.notFound('Category not found');
  res.json(category);
}));

// Admin: create category
router.post('/', auth, adminOnly, asyncHandler(async (req, res) => {
  const { name, description, icon, parentId, sortOrder } = req.body;
  if (!name) throw ApiError.badRequest('Category name is required');

  const slug = generateSlug(name);
  const category = await Category.create({ name, slug, description, icon, parentId, sortOrder });
  await delCachePattern('categories:*');
  res.status(201).json(category);
}));

// Admin: update category
router.put('/:id', auth, adminOnly, asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');

  const { name, description, icon, parentId, sortOrder } = req.body;
  if (name && name !== category.name) {
    (req.body as any).slug = generateSlug(name);
  }

  await category.update({ name, slug: (req.body as any).slug || category.slug, description, icon, parentId, sortOrder });
  await delCachePattern('categories:*');
  res.json(category);
}));

// Admin: delete category
router.delete('/:id', auth, adminOnly, asyncHandler(async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  await category.destroy();
  await delCachePattern('categories:*');
  res.status(204).send();
}));

export default router;
