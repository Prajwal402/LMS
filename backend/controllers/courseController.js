const db = require('../db');

// GET /api/courses
const getCourses = async (req, res) => {
  try {
    const { rows: courses } = await db.query(`
      SELECT 
        c.id, c.title, c.slug, c.description, c.category, c.thumbnail_url, c.instructor_name, c.status, c.created_at,
        COUNT(v.id) as total_lectures,
        COALESCE(SUM(v.duration), 0) as total_duration
      FROM Courses c
      LEFT JOIN Weeks w ON c.id = w.course_id
      LEFT JOIN Lectures v ON w.id = v.week_id
      WHERE c.status = 'published'
      GROUP BY c.id, c.title, c.slug, c.description, c.category, c.thumbnail_url, c.instructor_name, c.status, c.created_at
    `);
    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/courses/:courseId
const getCourseById = async (req, res) => {
  const { courseId } = req.params;
  const isNumeric = /^\d+$/.test(courseId);
  
  try {
    const query = isNumeric 
      ? 'SELECT * FROM Courses WHERE id = $1' 
      : 'SELECT * FROM Courses WHERE slug = $1';
    const { rows: courses } = await db.query(query, [courseId]);
    if (courses.length === 0) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    const course = courses[0];
    const realId = course.id;
    
    // Get total weeks and lectures count for the overview
    const { rows: stats } = await db.query(`
      SELECT 
        COUNT(DISTINCT s.id) as total_weeks, 
        COUNT(v.id) as total_lectures 
      FROM Weeks s 
      LEFT JOIN Lectures v ON s.id = v.week_id 
      WHERE s.course_id = $1
    `, [realId]);

    course.stats = stats[0];

    // Get curriculum preview (weeks and lecture titles)
    const { rows: weeks } = await db.query(
      'SELECT id, title, order_index FROM Weeks WHERE course_id = $1 ORDER BY order_index ASC',
      [realId]
    );

    const { rows: lectures } = await db.query(`
      SELECT v.week_id, v.title, v.duration, v.order_index, v.thumbnail_url
      FROM Lectures v
      JOIN Weeks s ON v.week_id = s.id
      WHERE s.course_id = $1
      ORDER BY s.order_index ASC, v.order_index ASC
    `, [realId]);

    course.curriculum = weeks.map(w => ({
      ...w,
      lectures: lectures.filter(l => l.week_id === w.id)
    }));

    res.json(course);
  } catch (error) {
    console.error('Error fetching course by ID:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/courses/:courseId/tree
const getCourseTree = async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;
  const isNumeric = /^\d+$/.test(courseId);

  try {
    // Get actual course ID if slug is provided
    let realCourseId = courseId;
    if (!isNumeric) {
      const { rows: courses } = await db.query('SELECT id FROM Courses WHERE slug = $1', [courseId]);
      if (courses.length === 0) return res.status(404).json({ message: 'Course not found' });
      realCourseId = courses[0].id;
    }

    // Check if enrolled
    const enrollment = await db.query(
      'SELECT 1 FROM Enrollments WHERE user_id = $1 AND course_id = $2',
      [userId, realCourseId]
    );

    if (enrollment.rows.length === 0) {
      return res.status(403).json({ message: 'Please enroll to access this course content', requires_enrollment: true });
    }

    // Fetch weeks
    const { rows: weeks } = await db.query(
      'SELECT id, title, order_index FROM Weeks WHERE course_id = $1 ORDER BY order_index ASC',
      [realCourseId]
    );

    // Fetch lectures for this course
    const { rows: lectures } = await db.query(`
      SELECT v.id, v.week_id, v.title, v.duration, v.order_index, v.thumbnail_url
      FROM Lectures v
      JOIN Weeks s ON v.week_id = s.id
      WHERE s.course_id = $1
      ORDER BY s.order_index ASC, v.order_index ASC
    `, [realCourseId]);

    // Fetch user progress for these lectures
    const { rows: progress } = await db.query(
      'SELECT lecture_id, is_completed FROM LectureProgress WHERE user_id = $1',
      [userId]
    );

    const progressMap = progress.reduce((acc, p) => {
      acc[p.lecture_id] = p.is_completed === true; // map boolean
      return acc;
    }, {});

    // Compute lock states and tree
    let tree = weeks.map(sec => ({
      ...sec,
      lectures: lectures.filter(v => v.week_id === sec.id).map(v => ({...v}))
    }));

    // Flatten lectures to compute prerequisite lock logic
    let flattenedLectures = [];
    tree.forEach(sec => {
      flattenedLectures = flattenedLectures.concat(sec.lectures);
    });

    let previousCompleted = true; // First lecture is always unlocked

    flattenedLectures.forEach((lecture) => {
      lecture.is_completed = !!progressMap[lecture.id];
      lecture.is_locked = !previousCompleted;
      
      // For the next lecture, the current one must be completed
      previousCompleted = lecture.is_completed;
    });

    res.json({ courseId, weeks: tree });
  } catch (error) {
    console.error('Error fetching course tree:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getCourses, getCourseById, getCourseTree };
