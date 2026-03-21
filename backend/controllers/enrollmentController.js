const db = require('../db');

// POST /api/enrollments
const enroll = async (req, res) => {
  const { course_id } = req.body;
  const userId = req.user.id;

  if (!course_id) {
    return res.status(400).json({ message: 'Course ID is required' });
  }

  try {
    // Check if course exists
    const course = await db.query('SELECT id FROM Courses WHERE id = $1', [course_id]);
    if (course.rows.length === 0) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if already enrolled
    const existing = await db.query(
      'SELECT * FROM Enrollments WHERE user_id = $1 AND course_id = $2',
      [userId, course_id]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Already enrolled in this course' });
    }

    // Enroll the user
    await db.query(
      'INSERT INTO Enrollments (user_id, course_id) VALUES ($1, $2)',
      [userId, course_id]
    );

    // Get the first lecture of the course to redirect to
    const firstLecture = await db.query(`
      SELECT v.id 
      FROM Lectures v
      JOIN Weeks s ON v.week_id = s.id
      WHERE s.course_id = $1
      ORDER BY s.order_index ASC, v.order_index ASC
      LIMIT 1
    `, [course_id]);

    res.status(201).json({ 
      message: 'Enrolled successfully', 
      redirect_to: firstLecture.rows[0] ? firstLecture.rows[0].id : null 
    });
  } catch (error) {
    console.error('Enrollment error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/enrollments/:courseId
const getEnrollmentStatus = async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;

  try {
    const { rows } = await db.query(
      'SELECT 1 FROM Enrollments WHERE user_id = $1 AND course_id = $2',
      [userId, courseId]
    );

    res.json({ is_enrolled: rows.length > 0 });
  } catch (error) {
    console.error('Error fetching enrollment status:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/enrollments/my-courses
const getMyCourses = async (req, res) => {
  const userId = req.user.id;

  try {
    const { rows: courses } = await db.query(`
      SELECT 
        c.id, c.title, c.slug, c.description, c.thumbnail_url, c.instructor_name,
        COUNT(v.id) as total_lectures,
        (
          SELECT COUNT(*) FROM LectureProgress lp 
          JOIN Lectures v2 ON lp.lecture_id = v2.id 
          JOIN Weeks w2 ON v2.week_id = w2.id 
          WHERE lp.user_id = $1 AND w2.course_id = c.id AND lp.is_completed = true
        ) as completed_lectures
      FROM Courses c
      JOIN Enrollments e ON c.id = e.course_id
      LEFT JOIN Weeks w ON c.id = w.course_id
      LEFT JOIN Lectures v ON w.id = v.week_id
      WHERE e.user_id = $1
      GROUP BY c.id
    `, [userId]);

    res.json(courses);
  } catch (error) {
    console.error('Error fetching my courses:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { enroll, getEnrollmentStatus, getMyCourses };
