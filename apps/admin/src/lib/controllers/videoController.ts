import DefaultController from "./defatultController";

class VideoController {
  static createMeetingSession(peerUserId: string) {
    return DefaultController.post("video/meeting-session", { peerUserId });
  }
}

export default VideoController;
