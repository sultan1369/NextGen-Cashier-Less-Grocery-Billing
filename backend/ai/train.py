from ultralytics import YOLO

model = YOLO("yolov8n-cls.pt")  # classification model

model.train(
    data="datasets/fruits",
    epochs=10,
    imgsz=224
)

model.export(format="onnx")