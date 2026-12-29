import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

export const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20);
  const filter = {};
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }
  if (req.query.role && ['ADMIN', 'VISITOR'].includes(req.query.role)) {
    filter.role = req.query.role;
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: users,
    pagination: buildPaginationMeta(total, page, limit),
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, isActive, name } = req.body;

  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');

  if (user._id.toString() === req.user._id.toString()) {
    if (role && role !== 'ADMIN') {
      throw new ApiError(400, 'You cannot remove your own admin privileges.');
    }
    if (isActive === false) {
      throw new ApiError(400, 'You cannot deactivate your own account.');
    }
  }

  if (role) user.role = role;
  if (typeof isActive === 'boolean') user.isActive = isActive;
  if (name) user.name = name.trim();

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: user.toSafeObject(),
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot delete your own account.');
  }
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new ApiError(404, 'User not found');

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
  });
});
