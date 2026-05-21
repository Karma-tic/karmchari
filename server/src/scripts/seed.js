import { sequelize, User, ROLES } from '../models/index.js';
import { env } from '../config/env.js';

const seed = async () => {
  await sequelize.authenticate();
  await sequelize.sync();

  const [admin, created] = await User.findOrCreate({
    where: { email: env.admin.email.toLowerCase() },
    defaults: {
      name: env.admin.name,
      email: env.admin.email.toLowerCase(),
      phone: env.admin.phone,
      passwordHash: env.admin.password,
      role: ROLES.ADMIN,
      isActive: true
    }
  });

  if (!created && admin.role !== ROLES.ADMIN) {
    await admin.update({ role: ROLES.ADMIN, isActive: true });
  }

  console.log(created ? 'Admin user created.' : 'Admin user already exists.');
  console.log(`Email: ${env.admin.email}`);
  console.log(`Phone: ${env.admin.phone}`);

  await sequelize.close();
};

seed().catch(async (err) => {
  console.error(err);
  await sequelize.close();
  process.exit(1);
});
