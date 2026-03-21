const db = require('../db');

// GET /api/progress/courses/:courseId
const getCourseProgress = async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.id;

  try {
    // Get total lectures for the course
    const { rows: lectures } = await db.query(`
      SELECT v.id 
      FROM Lectures v
      JOIN Weeks s ON v.week_id = s.id
      WHERE s.course_id = $1
    `, [courseId]);

    const totalLectures = lectures.length;
    if (totalLectures === 0) {
      return res.json({ completedLectures: 0, totalLectures: 0, percentage: 0 });
    }

    const lectureIds = lectures.map(v => v.id);

    // Get completed lectures for the user
    // We use IN ($2, $3, ...) clause which needs dynamic placeholders based on length of lectureIds
    const placeholders = lectureIds.map((_, i) => `$${i + 2}`).join(',');
    const query = `
      SELECT COUNT(*) as completed_count 
      FROM LectureProgress 
      WHERE user_id = $1 AND lecture_id IN (${placeholders}) AND is_completed = TRUE
    `;
    
    const { rows: progress } = await db.query(query, [userId, ...lectureIds]);
    const completedLectures = parseInt(progress[0].completed_count);
    const percentage = Math.round((completedLectures / totalLectures) * 100);

    res.json({ completedLectures, totalLectures, percentage });
  } catch (error) {
    console.error('Error fetching course progress:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET /api/progress/lectures/:lectureId
const getLectureProgress = async (req, res) => {
  const { lectureId } = req.params;
  const userId = req.user.id;

  try {
    const { rows: progress } = await db.query(
      'SELECT last_position_seconds, is_completed FROM LectureProgress WHERE user_id = $1 AND lecture_id = $2',
      [userId, lectureId]
    );

    if (progress.length === 0) {
      return res.json({ last_position_seconds: 0, is_completed: false });
    }

    res.json({ 
      last_position_seconds: progress[0].last_position_seconds,
      is_completed: progress[0].is_completed === true 
    });
  } catch (error) {
    console.error('Error fetching lecture progress:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// POST /api/progress/lectures/:lectureId
const updateLectureProgress = async (req, res) => {
  const { lectureId } = req.params;
  const userId = req.user.id;
  const { last_position_seconds, is_completed } = req.body;

  try {
    const { rows: existing } = await db.query(
      'SELECT user_id FROM LectureProgress WHERE user_id = $1 AND lecture_id = $2',
      [userId, lectureId]
    );

    if (existing.length > 0) {
      await db.query(`
        UPDATE LectureProgress 
        SET last_position_seconds = $1, is_completed = COALESCE(NULLIF($2, FALSE), is_completed), 
            completed_at = CASE WHEN $3 = TRUE THEN CURRENT_TIMESTAMP ELSE completed_at END
        WHERE user_id = $4 AND lecture_id = $5
      `, [last_position_seconds, is_completed, is_completed, userId, lectureId]);
    } else {
      await db.query(`
        INSERT INTO LectureProgress (user_id, lecture_id, last_position_seconds, is_completed, completed_at)
        VALUES ($1, $2, $3, $4, CASE WHEN $5 = TRUE THEN CURRENT_TIMESTAMP ELSE NULL END)
      `, [userId, lectureId, last_position_seconds || 0, is_completed || false, is_completed || false]);
    }

    res.json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error('Error updating lecture progress:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getCourseProgress, getLectureProgress, updateLectureProgress };
