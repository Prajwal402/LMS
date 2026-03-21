const db = require('./db');

async function seed() {
  try {
    console.log('Seeding multiple courses and data...');

    // Delete existing to run idempotently (order matters due to FKs)
    await db.query('DELETE FROM LectureProgress');
    await db.query('DELETE FROM Enrollments');
    await db.query('DELETE FROM Lectures');
    await db.query('DELETE FROM Weeks');
    await db.query('DELETE FROM Courses');

    // Insert Courses
    const nextJsCourse = await db.query(
      'INSERT INTO Courses (title, slug, description, thumbnail_url, instructor_name, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      ['Next.js Full Stack Masterclass', 'nextjs-masterclass', 'Learn how to build a production-ready application using Next.js 14, TailwindCSS, and Node.js.', 'https://img.youtube.com/vi/wm5gMKuwSYk/hqdefault.jpg', 'John Doe', 'published']
    );
    const course1Id = nextJsCourse.rows[0].id;

    const reactNativeCourse = await db.query(
      'INSERT INTO Courses (title, slug, description, thumbnail_url, instructor_name, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      ['React Native for Beginners', 'react-native-intro', 'Build cross-platform mobile apps for iOS and Android with React Native and Expo.', 'https://img.youtube.com/vi/0-S5a0eXPoc/hqdefault.jpg', 'Jane Smith', 'published']
    );
    const course2Id = reactNativeCourse.rows[0].id;

    const nodeJsCourse = await db.query(
      'INSERT INTO Courses (title, slug, description, thumbnail_url, instructor_name, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      ['Advanced Node.js Backend', 'advanced-nodejs', 'Deep dive into Node.js architecture, child processes, and high-performance APIs.', 'https://img.youtube.com/vi/9L77QExavI0/hqdefault.jpg', 'Bob Dev', 'published']
    );
    const course3Id = nodeJsCourse.rows[0].id;

    // --- Course 1: Next.js ---
    const c1w1 = await db.query('INSERT INTO Weeks (course_id, title, order_index) VALUES ($1, $2, $3) RETURNING id', [course1Id, 'Getting Started', 1]);
    const c1w1Id = c1w1.rows[0].id;
    await db.query('INSERT INTO Lectures (week_id, title, description, youtube_url, duration, order_index) VALUES ($1, $2, $3, $4, $5, $6)', [c1w1Id, 'Introduction to Next.js', 'Welcome to the Next.js Masterclass.', 'https://www.youtube.com/watch?v=wm5gMKuwSYk', 645, 1]);
    await db.query('INSERT INTO Lectures (week_id, title, description, youtube_url, duration, order_index) VALUES ($1, $2, $3, $4, $5, $6)', [c1w1Id, 'Project Setup', 'Setting up our development environment.', 'https://www.youtube.com/watch?v=ZjAqacIC_3c', 850, 2]);

    // --- Course 2: React Native ---
    const c2w1 = await db.query('INSERT INTO Weeks (course_id, title, order_index) VALUES ($1, $2, $3) RETURNING id', [course2Id, 'Mobile Development Fundamentals', 1]);
    const c2w1Id = c2w1.rows[0].id;
    await db.query('INSERT INTO Lectures (week_id, title, description, youtube_url, duration, order_index) VALUES ($1, $2, $3, $4, $5, $6)', [c2w1Id, 'Introduction to React Native', 'Why choose React Native for mobile?', 'https://www.youtube.com/watch?v=gvkqT_Uoahw', 900, 1]);

    // --- Course 3: Advanced Node.js ---
    const c3w1 = await db.query('INSERT INTO Weeks (course_id, title, order_index) VALUES ($1, $2, $3) RETURNING id', [course3Id, 'Node.js Internals', 1]);
    const c3w1Id = c3w1.rows[0].id;
    await db.query('INSERT INTO Lectures (week_id, title, description, youtube_url, duration, order_index) VALUES ($1, $2, $3, $4, $5, $6)', [c3w1Id, 'The Event Loop', 'Understanding how Node.js handles async operations.', 'https://www.youtube.com/watch?v=65f_J2Yl8iM', 1100, 1]);

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
