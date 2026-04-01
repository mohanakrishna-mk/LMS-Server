import sequelize from '@shared/database/connection';
import { setupAssociations, User, Category, Course, Section, Lesson } from '@shared/database/associations';
import { generateSlug } from '@shared/utils/helpers';

async function seed() {
  try {
    setupAssociations();
    await sequelize.authenticate();
    await sequelize.sync({ force: true }); // WARNING: drops all tables
    console.log('✅ Database synced (force)');

    // ─── Users ───
    const admin = await User.create({
      username: 'admin',
      email: 'admin@learnhub.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
    });

    const instructor1 = await User.create({
      username: 'john_instructor',
      email: 'john@learnhub.com',
      password: 'instructor123',
      firstName: 'John',
      lastName: 'Smith',
      role: 'instructor',
      bio: 'Senior Full Stack Developer with 10+ years of experience in web technologies.',
    });

    const instructor2 = await User.create({
      username: 'jane_instructor',
      email: 'jane@learnhub.com',
      password: 'instructor123',
      firstName: 'Jane',
      lastName: 'Doe',
      role: 'instructor',
      bio: 'Data Science expert and AWS certified solutions architect.',
    });

    const student1 = await User.create({
      username: 'alice_student',
      email: 'alice@example.com',
      password: 'student123',
      firstName: 'Alice',
      lastName: 'Johnson',
    });

    const student2 = await User.create({
      username: 'bob_student',
      email: 'bob@example.com',
      password: 'student123',
      firstName: 'Bob',
      lastName: 'Williams',
    });

    console.log('✅ Users seeded');

    // ─── Categories ───
    const categories = await Category.bulkCreate([
      { name: 'Web Development', slug: 'web-development', description: 'Frontend, Backend, and Full Stack', icon: 'code' },
      { name: 'Data Science', slug: 'data-science', description: 'ML, AI, and Data Analytics', icon: 'chart-bar' },
      { name: 'Mobile Development', slug: 'mobile-development', description: 'iOS, Android, and Cross-Platform', icon: 'smartphone' },
      { name: 'DevOps & Cloud', slug: 'devops-cloud', description: 'AWS, Docker, CI/CD, Kubernetes', icon: 'cloud' },
      { name: 'Database', slug: 'database', description: 'SQL, NoSQL, and Data Modeling', icon: 'database' },
      { name: 'Design', slug: 'design', description: 'UI/UX, Figma, Graphic Design', icon: 'palette' },
    ]);
    console.log('✅ Categories seeded');

    // ─── Courses ───
    const course1 = await Course.create({
      title: 'Complete Node.js & Express Bootcamp',
      slug: generateSlug('Complete Node.js & Express Bootcamp'),
      description: 'Master Node.js, Express, PostgreSQL, and build production-ready REST APIs from scratch.',
      shortDescription: 'Build real-world APIs with Node.js and Express',
      instructorId: instructor1.id,
      categoryId: categories[0].id,
      level: 'intermediate',
      price: 1999,
      discountPrice: 499,
      tags: ['nodejs', 'express', 'postgresql', 'api', 'typescript'],
      requirements: ['Basic JavaScript knowledge', 'Understanding of HTTP'],
      whatYouLearn: ['Build REST APIs from scratch', 'Authentication with JWT', 'PostgreSQL with Sequelize', 'Deploy to production'],
      status: 'published',
      publishedAt: new Date(),
      isFeatured: true,
    });

    const course2 = await Course.create({
      title: 'React 18 Complete Guide with TypeScript',
      slug: generateSlug('React 18 Complete Guide with TypeScript'),
      description: 'Learn React 18, TypeScript, Redux Toolkit, React Query, and build modern web applications.',
      shortDescription: 'Modern React with TypeScript and state management',
      instructorId: instructor1.id,
      categoryId: categories[0].id,
      level: 'beginner',
      price: 2499,
      discountPrice: 699,
      tags: ['react', 'typescript', 'redux', 'frontend'],
      requirements: ['HTML & CSS basics', 'JavaScript fundamentals'],
      whatYouLearn: ['React 18 features', 'TypeScript with React', 'Redux Toolkit v2', 'React Query / RTK Query'],
      status: 'published',
      publishedAt: new Date(),
      isFeatured: true,
    });

    const course3 = await Course.create({
      title: 'AWS Solutions Architect Masterclass',
      slug: generateSlug('AWS Solutions Architect Masterclass'),
      description: 'Prepare for AWS certification. Learn EC2, S3, Lambda, DynamoDB, and cloud architecture patterns.',
      shortDescription: 'Cloud architecture with AWS services',
      instructorId: instructor2.id,
      categoryId: categories[3].id,
      level: 'advanced',
      price: 3499,
      tags: ['aws', 'cloud', 'devops', 'lambda', 'dynamodb'],
      status: 'published',
      publishedAt: new Date(),
    });
    console.log('✅ Courses seeded');

    // ─── Sections & Lessons for Course 1 ───
    const s1 = await Section.create({ courseId: course1.id, title: 'Getting Started', sortOrder: 0 });
    const s2 = await Section.create({ courseId: course1.id, title: 'Express Fundamentals', sortOrder: 1 });
    const s3 = await Section.create({ courseId: course1.id, title: 'Database & Sequelize', sortOrder: 2 });

    await Lesson.bulkCreate([
      { sectionId: s1.id, courseId: course1.id, title: 'Course Introduction', slug: generateSlug('Course Introduction'), type: 'video', videoDuration: 300, sortOrder: 0, isFreePreview: true, isPublished: true },
      { sectionId: s1.id, courseId: course1.id, title: 'Setting Up Your Environment', slug: generateSlug('Setting Up Your Environment'), type: 'text', sortOrder: 1, isPublished: true, content: '# Environment Setup\n\nInstall Node.js LTS, VS Code, and PostgreSQL...' },
      { sectionId: s1.id, courseId: course1.id, title: 'Node.js Fundamentals Review', slug: generateSlug('Node.js Fundamentals Review'), type: 'video', videoDuration: 900, sortOrder: 2, isPublished: true },
      { sectionId: s2.id, courseId: course1.id, title: 'Your First Express Server', slug: generateSlug('Your First Express Server'), type: 'video', videoDuration: 720, sortOrder: 0, isPublished: true },
      { sectionId: s2.id, courseId: course1.id, title: 'Routing & Middleware', slug: generateSlug('Routing & Middleware'), type: 'video', videoDuration: 1200, sortOrder: 1, isPublished: true },
      { sectionId: s2.id, courseId: course1.id, title: 'Error Handling Patterns', slug: generateSlug('Error Handling Patterns'), type: 'video', videoDuration: 600, sortOrder: 2, isPublished: true },
      { sectionId: s3.id, courseId: course1.id, title: 'PostgreSQL Basics', slug: generateSlug('PostgreSQL Basics'), type: 'video', videoDuration: 800, sortOrder: 0, isPublished: true },
      { sectionId: s3.id, courseId: course1.id, title: 'Sequelize ORM Setup', slug: generateSlug('Sequelize ORM Setup'), type: 'video', videoDuration: 900, sortOrder: 1, isPublished: true },
      { sectionId: s3.id, courseId: course1.id, title: 'Section Quiz', slug: generateSlug('Database Section Quiz'), type: 'quiz', sortOrder: 2, isPublished: true },
    ]);

    // Update course stats
    await course1.update({ totalSections: 3, totalLessons: 9, totalDuration: 5420 });
    console.log('✅ Sections & Lessons seeded');

    console.log('\n🎉 Seeding complete!\n');
    console.log('Credentials:');
    console.log('  Admin:      admin / admin123');
    console.log('  Instructor: john_instructor / instructor123');
    console.log('  Instructor: jane_instructor / instructor123');
    console.log('  Student:    alice_student / student123');
    console.log('  Student:    bob_student / student123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

seed();
