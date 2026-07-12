using UnityEngine;

public class OrbitCamera : MonoBehaviour
{
    public Transform target;
    public float distance = 40f;
    public float minDistance = 5f;
    public float maxDistance = 120f;

    public float orbitSpeed = 4f;
    public float zoomSpeed = 10f;
    public float panSpeed = 0.5f;

    public float minPitch = -85f;
    public float maxPitch = 85f;

    public float smoothing = 10f;

    [Header("Auto-orbit when idle")] public bool autoOrbit = true;
    public float autoOrbitSpeed = 8f;
    public float idleDelay = 3f;

    Vector3 pivot;
    float yaw;
    float pitch = 20f;
    float targetDistance;
    float lastInputTime;

    float curYaw, curPitch, curDistance;
    Vector3 curPivot;

    void Start()
    {
        pivot = target ? target.position : Vector3.zero;
        curPivot = pivot;
        targetDistance = curDistance = distance;

        Vector3 angles = transform.eulerAngles;
        yaw = curYaw = angles.y;
        pitch = curPitch = angles.x;
    }

    void Update()
    {
        HandleMouse();
        HandleTouch();
        HandleAutoOrbit();
    }

    void LateUpdate()
    {
        pitch = Mathf.Clamp(pitch, minPitch, maxPitch);
        targetDistance = Mathf.Clamp(targetDistance, minDistance, maxDistance);

        float t = smoothing <= 0f ? 1f : 1f - Mathf.Exp(-smoothing * Time.deltaTime);
        curYaw = Mathf.LerpAngle(curYaw, yaw, t);
        curPitch = Mathf.LerpAngle(curPitch, pitch, t);
        curDistance = Mathf.Lerp(curDistance, targetDistance, t);
        curPivot = Vector3.Lerp(curPivot, pivot, t);

        Quaternion rot = Quaternion.Euler(curPitch, curYaw, 0f);
        transform.position = curPivot - (rot * Vector3.forward) * curDistance;
        transform.rotation = rot;
    }

    void MarkInput() => lastInputTime = Time.time;

    void HandleMouse()
    {
        if (Input.GetMouseButton(0))
        {
            yaw += Input.GetAxis("Mouse X") * orbitSpeed;
            pitch -= Input.GetAxis("Mouse Y") * orbitSpeed;
            MarkInput();
        }

        if (Input.GetMouseButton(1) || Input.GetMouseButton(2))
        {
            Vector3 move = (-transform.right * Input.GetAxis("Mouse X")
                            - transform.up * Input.GetAxis("Mouse Y")) * (panSpeed * (curDistance * 0.05f));
            pivot += move;
            MarkInput();
        }

        float scroll = Input.GetAxis("Mouse ScrollWheel");
        if (Mathf.Abs(scroll) > 0.0001f)
        {
            targetDistance -= scroll * zoomSpeed * 10f;
            MarkInput();
        }
    }

    void HandleTouch()
    {
        int count = Input.touchCount;
        if (count == 1)
        {
            Touch t0 = Input.GetTouch(0);
            if (t0.phase == TouchPhase.Moved)
            {
                yaw += t0.deltaPosition.x * orbitSpeed * 0.02f;
                pitch -= t0.deltaPosition.y * orbitSpeed * 0.02f;
                MarkInput();
            }
        }
        else if (count == 2)
        {
            Touch a = Input.GetTouch(0);
            Touch b = Input.GetTouch(1);

            // Pinch → zoom
            Vector2 aPrev = a.position - a.deltaPosition;
            Vector2 bPrev = b.position - b.deltaPosition;
            float prevGap = (aPrev - bPrev).magnitude;
            float gap = (a.position - b.position).magnitude;
            targetDistance -= (gap - prevGap) * zoomSpeed * 0.01f;

            // Two-finger drag → pan
            Vector2 avgDelta = (a.deltaPosition + b.deltaPosition) * 0.5f;
            Vector3 move = (-transform.right * avgDelta.x - transform.up * avgDelta.y) * (panSpeed * 0.02f * (curDistance * 0.05f));
            pivot += move;

            MarkInput();
        }
    }

    void HandleAutoOrbit()
    {
        if (!autoOrbit) return;
        if (Time.time - lastInputTime < idleDelay) return;
        yaw += autoOrbitSpeed * Time.deltaTime;
    }

    public void ResetView()
    {
        pivot = target ? target.position : Vector3.zero;
        targetDistance = distance;
        pitch = 20f;
        MarkInput();
    }
}