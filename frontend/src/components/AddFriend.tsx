import { useState } from "react";
import { useUser } from "../context/FriendContext";

const AddFriend = () => {
  const { createFriendRequest } = useUser();
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showErrorMessage, setShowErrorMessage] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [showemptyFieldMessage, setShowEmptyFieldMessage] = useState(false);
  const [receiverUsername, setReceiverUsername] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!receiverUsername.trim()) {
      setShowEmptyFieldMessage(true);
      setShowSuccessMessage(false);
      setShowErrorMessage(false);
      return;
    }
    handleCreateRequest();
  };

  const handleCreateRequest = async () => {
    setSubmitting(true);
    try {
      await createFriendRequest(receiverUsername.trim());

      setShowErrorMessage(false);
      setShowEmptyFieldMessage(false);
      setShowSuccessMessage(true);
    } catch (err) {
      setErrorText(
        (err as { message?: string })?.message ||
          "Failed to send friend request. Please try again.",
      );
      setShowSuccessMessage(false);
      setShowEmptyFieldMessage(false);
      setShowErrorMessage(true);
    } finally {
      setSubmitting(false);
    }
  };

  const message = showSuccessMessage
    ? "Friend request sent successfully!"
    : showErrorMessage
      ? errorText
      : showemptyFieldMessage
        ? "Please enter a username."
        : "";

  const messageClassName = showSuccessMessage
    ? "friend-message success"
    : "friend-message error";

  return (
    <section className="friend-section">
      <form onSubmit={handleSubmit} className="friend-form">
        <div className="friend-form-field">
          <input
            className="inputField"
            type="text"
            value={receiverUsername}
            onChange={(event) => setReceiverUsername(event.target.value)}
            placeholder="username"
            aria-label="Friend's username"
          />

          <p className={messageClassName}>{message}</p>
        </div>
        <button className="friend-action-button w-fit" type="submit" disabled={submitting}>
          add friend
        </button>
      </form>
    </section>
  );
};

export default AddFriend;
