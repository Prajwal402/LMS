const db = require('./db');

const categories = [
  'Programming',
  'Data Science',
  'Web Development',
  'Cybersecurity',
  'Cloud Computing',
  'Databases',
  'DevOps',
  'AI & Deep Learning'
];

const instructors = [
  'Dr. Angela Yu', 'Colt Steele', 'Maximilian Schwarzmüller', 'Brad Traversy', 'Andrew Ng',
  'Stephen Grider', 'Mosh Hamedani', 'Kent C. Dodds', 'Sarah Drasner', 'Quincy Larson'
];

const youtubeVideos = [
  { title: 'JavaScript Crash Course', url: 'https://www.youtube.com/watch?v=hdI2bqOjy3c', duration: 3200 },
  { title: 'React Full Course for Beginners', url: 'https://www.youtube.com/watch?v=bMknfKXIFA8', duration: 18000 },
  { title: 'Python for Data Science', url: 'https://www.youtube.com/watch?v=rfscVS0vtbw', duration: 14400 },
  { title: 'Node.js Express Tutorial', url: 'https://www.youtube.com/watch?v=L72fhGm1tfE', duration: 5400 },
  { title: 'Next.js 14 App Router', url: 'https://www.youtube.com/watch?v=wm5gMKuwSYk', duration: 645 },
  { title: 'AWS Cloud Practitioner', url: 'https://www.youtube.com/watch?v=SOTamWNgDKc', duration: 10800 },
  { title: 'SQL Beginner to Advanced', url: 'https://www.youtube.com/watch??v=HXV3zeQKqGY', duration: 3600 },
  { title: 'Docker and Kubernetes', url: 'https://www.youtube.com/watch?v=bhBSlnQah2k', duration: 7200 },
  { title: 'Machine Learning with Python', url: 'https://www.youtube.com/watch?v=GwIo3gDZCVQ', duration: 12000 },
  { title: 'Cyber Security Full Course', url: 'https://www.youtube.com/watch?v=nzj7Wg4DAbs', duration: 15600 }
];

const categoriesData = {
  'Programming': [
    { title: 'Python for Data Science & AI', keywords: ['python', 'data'] },
    { title: 'Advanced Java: Design Patterns', keywords: ['java', 'structure'] },
    { title: 'Go Programming: Microservices', keywords: ['go', 'network'] },
    { title: 'C++ Core Guidelines & Systems', keywords: ['cpp', 'code'] },
    { title: 'Swift iOS App Powerhouse', keywords: ['swift', 'mobile'] },
    { title: 'Rust: Safe & Fast Systems', keywords: ['rust', 'ferris'] },
    { title: 'Kotlin for Android Pro', keywords: ['kotlin', 'android'] }
  ],
  'Data Science': [
    { title: 'Machine Learning with Scikit-Learn', keywords: ['machine-learning'] },
    { title: 'Data Visualization with Tableau', keywords: ['dashboard', 'chart'] },
    { title: 'Statistical Inference with R', keywords: ['statistics', 'graph'] },
    { title: 'Big Data Engineering with Spark', keywords: ['big-data'] },
    { title: 'NLP: Processing Human Language', keywords: ['nlp', 'text'] },
    { title: 'Time Series Analysis & Forecasting', keywords: ['finance', 'graph'] },
    { title: 'Data Ethics & Privacy', keywords: ['privacy', 'data'] }
  ],
  'Web Development': [
    { title: 'React.js Mastery: 2024 Edition', keywords: ['react', 'frontend'] },
    { title: 'Next.js Full Stack Architecture', keywords: ['nextjs', 'website'] },
    { title: 'Tailwind CSS: Modern UI Design', keywords: ['css', 'design'] },
    { title: 'Vue.js 3 Composition API', keywords: ['vue', 'javascript'] },
    { title: 'TypeScript for Enterprise', keywords: ['typescript'] },
    { title: 'Web Performance Optimization', keywords: ['speed', 'clock'] },
    { title: 'Accessible Web Design (A11y)', keywords: ['accessibility'] }
  ],
  'Cybersecurity': [
    { title: 'Ethical Hacking: Pentesting', keywords: ['hacker', 'security'] },
    { title: 'Network Security & Analysis', keywords: ['network-security'] },
    { title: 'Cloud Security Fundamentals', keywords: ['cloud-security'] },
    { title: 'Forensics & Incident Response', keywords: ['forensics'] },
    { title: 'Cryptography & Encryption', keywords: ['crypto', 'privacy'] },
    { title: 'Web App Security (OWASP)', keywords: ['shield', 'web'] },
    { title: 'Zero Trust Architecture', keywords: ['lock', 'security'] }
  ],
  'Cloud Computing': [
    { title: 'AWS Solutions Architect Pro', keywords: ['aws', 'cloud'] },
    { title: 'Google Cloud Associate Engineer', keywords: ['gcp'] },
    { title: 'Microsoft Azure Administrator', keywords: ['azure'] },
    { title: 'Serverless with AWS Lambda', keywords: ['serverless'] },
    { title: 'Cloud Native Apps with Docker', keywords: ['docker', 'cloud'] },
    { title: 'Multi-Cloud Management', keywords: ['cloud', 'connect'] },
    { title: 'Hybrid Cloud Solutions', keywords: ['cloud', 'server'] }
  ],
  'Databases': [
    { title: 'PostgreSQL: Query Optimization', keywords: ['postgres', 'database'] },
    { title: 'MongoDB: NoSQL Data Modeling', keywords: ['mongodb'] },
    { title: 'Redis: High Performance Caching', keywords: ['redis', 'cache'] },
    { title: 'SQL Server Administration', keywords: ['sql-server'] },
    { title: 'Database Design & Relations', keywords: ['database-design'] },
    { title: 'Cassandra: Wide Column Store', keywords: ['database', 'distributed'] },
    { title: 'Neo4j: Graph Data Science', keywords: ['graph', 'network'] }
  ],
  'DevOps': [
    { title: 'CI/CD with GitHub Actions', keywords: ['pipeline', 'github'] },
    { title: 'Terraform: Infrastructure as Code', keywords: ['terraform', 'cloud'] },
    { title: 'Kubernetes in Production', keywords: ['kubernetes', 'devops'] },
    { title: 'Ansible: Config Management', keywords: ['ansible'] },
    { title: 'Monitoring with Prometheus', keywords: ['monitoring', 'grafana'] },
    { title: 'Site Reliability Engineering', keywords: ['sre', 'uptime'] },
    { title: 'GitOps with ArgoCD', keywords: ['gitops', 'kubernetes'] }
  ],
  'AI & Deep Learning': [
    { title: 'Generative AI with Transformers', keywords: ['ai', 'brain'] },
    { title: 'PyTorch for Deep Learning', keywords: ['pytorch'] },
    { title: 'Computer Vision with OpenCV', keywords: ['computer-vision', 'camera'] },
    { title: 'Reinforcement Learning Mastery', keywords: ['robot', 'ai'] },
    { title: 'Neural Networks from Scratch', keywords: ['neural-network'] },
    { title: 'AI in Healthcare & Biotech', keywords: ['healthcare', 'dna'] },
    { title: 'AI Ethics & Governance', keywords: ['ethics', 'ai'] }
  ]
};

async function seed() {
  try {
    console.log('Starting Diversified Expanded Seeding (50+ Unique Courses)...');

    // Clean start
    await db.query('DELETE FROM LectureProgress');
    await db.query('DELETE FROM Enrollments');
    await db.query('DELETE FROM Lectures');
    await db.query('DELETE FROM Weeks');
    await db.query('DELETE FROM Courses');

    let totalCourses = 0;
    let totalLectures = 0;

    for (const [cat, coursesList] of Object.entries(categoriesData)) {
      console.log(`Generating courses for: ${cat}`);
      
      for (const courseData of coursesList) {
        totalCourses++;
        const title = courseData.title;
        const slug = title.toLowerCase().replace(/[^a-z0-9]/g, '-') + `-${totalCourses}`;
        const description = `A comprehensive deep dive into ${title}. This course covers everything from basics to advanced techniques. Ideal for students looking to master ${cat} in 2024.`;
        const instructor = instructors[Math.floor(Math.random() * instructors.length)];
        
        // Hardcoded high-quality Unsplash IDs for reliability and "respectiveness"
        const categoryThumbMapping = {
          'Programming': ['photo-1517694712202-14dd9538aa97', 'photo-1587620962725-abab7fe55159', 'photo-1516116216624-53e697fedbea'],
          'Data Science': ['photo-1551288049-bebda4e38f71', 'photo-1526374965328-7f61d4dc18c5', 'photo-1451187580459-43490279c0fa'],
          'Web Development': ['photo-1498050108023-c5249f4df085', 'photo-1547658719-da2b51169166', 'photo-1461749280684-dccba630e2f6'],
          'Cybersecurity': ['photo-1550751827-4bd374c3f58b', 'photo-1563986768609-322da13575f3', 'photo-1510511459019-5dee6714fd01'],
          'Cloud Computing': ['photo-1451187580459-43490279c0fa', 'photo-1558494949-ef010cbdcc48', 'photo-1511174511577-2357f3da7d0f'],
          'Databases': ['photo-1544383835-bda2bc66a55d', 'photo-1521185496955-15097b20c5fe', 'photo-1504639725590-34d0984388bd'],
          'DevOps': ['photo-1518770660439-4636190af475', 'photo-1581091226825-a6a2a5aee158', 'photo-1550751827-4bd374c3f58b'],
          'AI & Deep Learning': ['photo-1523961131990-5ea7c61b2107', 'photo-1485827404703-89b55fcc595e', 'photo-1507146426996-ef05306b995a']
        };

        const ids = categoryThumbMapping[cat] || ['photo-1516321318423-f06f85e504b3'];
        const photoId = ids[Math.floor(Math.random() * ids.length)];
        const thumbnail = `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=800&q=80`; 

        // Insert Course
        const courseRes = await db.query(
          'INSERT INTO Courses (title, slug, description, category, thumbnail_url, instructor_name, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
          [title, slug, description, cat, thumbnail, instructor, 'published']
        );
        const courseId = courseRes.rows[0].id;

        // Insert 2 Weeks per course
        for (let w = 1; w <= 2; w++) {
          const weekRes = await db.query(
            'INSERT INTO Weeks (course_id, title, order_index) VALUES ($1, $2, $3) RETURNING id',
            [courseId, `Module ${w}: ${w === 1 ? 'Foundations' : 'Advanced Concepts'}`, w]
          );
          const weekId = weekRes.rows[0].id;

          // Insert 3 Lectures per week
          for (let l = 1; l <= 3; l++) {
            totalLectures++;
            const video = youtubeVideos[Math.floor(Math.random() * youtubeVideos.length)];
            const lecturePhotoId = ids[totalLectures % ids.length];
            const videoThumbnail = `https://images.unsplash.com/${lecturePhotoId}?auto=format&fit=crop&w=400&q=80`;

            await db.query(
              'INSERT INTO Lectures (week_id, title, description, youtube_url, thumbnail_url, duration, order_index) VALUES ($1, $2, $3, $4, $5, $6, $7)',
              [weekId, `Lesson ${l}: ${video.title} Preview`, `Detailed breakdown of lesson ${l} in the course: ${title}.`, video.url, videoThumbnail, video.duration, l]
            );
          }
        }
      }
    }

    console.log(`Successfully seeded ${totalCourses} courses and ${totalLectures} lectures!`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
