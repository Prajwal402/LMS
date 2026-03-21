const db = require('../db');

// GET /api/lectures/:lectureId
const getLectureInfo = async (req, res) => {
  const { lectureId } = req.params;
  const userId = req.user.id;

  try {
    const { rows: lectures } = await db.query(`
      SELECT v.id, v.week_id, v.title, v.description, v.youtube_url, v.thumbnail_url, v.duration, v.order_index, s.course_id
      FROM Lectures v
      JOIN Weeks s ON v.week_id = s.id
      WHERE v.id = $1
    `, [lectureId]);

    if (lectures.length === 0) {
      return res.status(404).json({ message: 'Lecture not found' });
    }

    const lecture = lectures[0];
    const courseId = lecture.course_id;

    // To figure out if it's locked, we need to check the previous lecture in the whole curriculum
    const { rows: allLectures } = await db.query(`
      SELECT v.id 
      FROM Lectures v
      JOIN Weeks s ON v.week_id = s.id
      WHERE s.course_id = $1
      ORDER BY s.order_index ASC, v.order_index ASC
    `, [courseId]);

    const currentIndex = allLectures.findIndex(v => parseInt(v.id) === parseInt(lectureId));
    const previousLecture = currentIndex > 0 ? allLectures[currentIndex - 1] : null;
    const nextLecture = currentIndex < allLectures.length - 1 ? allLectures[currentIndex + 1] : null;

    let isLocked = false;
    if (previousLecture) {
      const { rows: prevProgress } = await db.query(
        'SELECT is_completed FROM LectureProgress WHERE user_id = $1 AND lecture_id = $2',
        [userId, previousLecture.id]
      );
      if (prevProgress.length === 0 || prevProgress[0].is_completed === false) {
        isLocked = true;
      }
    }

    if (isLocked) {
      return res.status(403).json({ 
        message: 'Complete the previous lesson to unlock this lecture.',
        locked: true 
      });
    }

    res.json({
      ...lecture,
      previousLectureId: previousLecture ? parseInt(previousLecture.id) : null,
      nextLectureId: nextLecture ? parseInt(nextLecture.id) : null,
      locked: false
    });
  } catch (error) {
    console.error('Error fetching lecture:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getLectureInfo };
