import React, { useState } from 'react';
import styles from './ProjectDashboard.module.css';
import { UserTaskSubmission, UserTaskSubmission_comments } from '../../Api/Task';
import ToastComp from '../Toast/ToastComp';
import Loader from '../../Loader';
import { toast } from 'react-hot-toast'
const SubmitForm = ({ taskname, taskId, submitData, setSubmitData }) => {
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false)

  const handleAddComment = () => {
    if (comment.trim() === "") {
      setErrors(prev => ({ ...prev, comment: "Comment cannot be empty" }));
      return;
    }
    setSubmitData(prev => ({ ...prev, comments: [...prev?.comments, comment] }));
    setComment("");
    setErrors(prev => ({ ...prev, comment: "" }));
    HandleUserTaskComments(comment)
  };

  const handleChange = (e) => {
    setSubmitData(prev => ({ ...prev, description: e.target.value }));
  };

  const HandleUserTaskComments = async (comment) => {
    const UserComment = [...submitData?.comments, comment]
    const res = await UserTaskSubmission_comments(taskId, UserComment)
    toast.success(res.message)

    setComment("")
  }

  const handleSubmit = async () => {
    if (loading) {
      toast.error("Please wait task is being processed")
      return
    }
    setLoading(true)
    if (!submitData?.description) {
      setErrors((prev) => ({ ...prev, description: "description required" }))
      setLoading(false)
      return
    }

    const res = await UserTaskSubmission(taskname, taskId, submitData)
    toast.success(res.message)
    setSubmitData((prev) => ({ ...prev, submittedDate: res?.Date }))
    setLoading(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }} >
      <h3>Comments</h3>
      <div className={styles.Commentox}>
        {submitData?.comments && submitData.comments.length > 0 ? (
          submitData.comments.map((comment, i) => <p key={i} className={styles.com}  >{comment}</p>)
        ) : (
          <p>No comments added</p>
        )}
      </div>
      <h3>Submit your task</h3>
      <div className={styles.submittask}>
        <div>
          <label htmlFor="comment">Comment</label>
          <textarea
            id="comment"
            rows={2}
            style={{height:'80px'}}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button onClick={handleAddComment}>Add Comment</button>
          {errors.comment && <p style={{ color: '#EF4444', textDecoration: "none", fontSize: '13px' }}>{errors.comment}</p>}
        </div>
        <div>
          <label htmlFor="Description">Description</label>
          <textarea
            onChange={handleChange}
            name="Description"
            id="Description"
          ></textarea>
        </div>
        {errors?.description && <p style={{ color: '#EF4444', textDecoration: "none", fontSize: '13px' }}>{errors?.description}</p>}
        <div disabled={loading} loading onClick={() => handleSubmit()} className={styles.submitbtn}>
          <button>{loading ? <Loader /> : 'Submit Task'}</button>
        </div>
      </div>
    </div>
  );
};

export default SubmitForm;
