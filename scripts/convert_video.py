import sys
import cv2

def main():
    if len(sys.argv) < 3:
        sys.exit(1)

    in_path = sys.argv[1]
    out_path = sys.argv[2]

    cap = cv2.VideoCapture(in_path)
    if not cap.isOpened():
        sys.exit(1)

    fps = cap.get(cv2.CAP_PROP_FPS)
    if not fps or fps <= 0 or fps > 60:
        fps = 24.0

    orig_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    orig_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    if orig_w <= 0 or orig_h <= 0:
        cap.release()
        sys.exit(1)

    # Cap width to 1280px for fast web streaming
    max_w = 1280
    if orig_w > max_w:
        scale = max_w / orig_w
        out_w = max_w
        out_h = max(2, int(orig_h * scale) // 2 * 2)
    else:
        out_w = orig_w // 2 * 2
        out_h = orig_h // 2 * 2

    fourcc = cv2.VideoWriter_fourcc(*"VP80")
    writer = cv2.VideoWriter(out_path, fourcc, min(fps, 30.0), (out_w, out_h))
    if not writer.isOpened():
        cap.release()
        sys.exit(1)

    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if frame.shape[1] != out_w or frame.shape[0] != out_h:
            frame = cv2.resize(frame, (out_w, out_h), interpolation=cv2.INTER_AREA)
        writer.write(frame)

    cap.release()
    writer.release()

if __name__ == "__main__":
    main()
