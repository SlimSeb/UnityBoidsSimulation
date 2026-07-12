using System.Collections.Generic;
using UnityEngine;

public class BoidsContainer : MonoBehaviour
{
[Header("Setup")]
    public GameObject boidPrefab;
    public Transform boidContainer;
    public int boidCount = 100;
    public Vector3 boundsSize = new Vector3(30, 20, 30);

    [Header("Movement")]
    public float minSpeed = 2f;
    public float maxSpeed = 6f;
    public float maxSteerForce = 3f;

    [Header("Perception")]
    public float perceptionRadius = 3f;
    public float avoidanceRadius = 1.5f;

    [System.Serializable]
    public class Rule
    {
        public bool enabled = true;
        public float weight = 1f;
    }

    [Header("Rules")]
    public Rule separation = new Rule { enabled = true, weight = 1.5f };
    public Rule alignment = new Rule { enabled = true, weight = 1f };
    public Rule cohesion = new Rule { enabled = true, weight = 1f };
    public Rule boundsRule = new Rule { enabled = true, weight = 2f };

    class Boid
    {
        public Transform t;
        public Vector3 position;
        public Vector3 velocity;
    }

    readonly List<Boid> boids = new();
    static BoidsContainer instance;

    void Awake() { instance = this; }

    void Start()
    {
        for (int i = 0; i < boidCount; i++)
            SpawnBoid();
    }

    void SpawnBoid()
    {
        Vector3 pos = new Vector3(
            Random.Range(-boundsSize.x, boundsSize.x) * 0.5f,
            Random.Range(-boundsSize.y, boundsSize.y) * 0.5f,
            Random.Range(-boundsSize.z, boundsSize.z) * 0.5f);

        GameObject go = Instantiate(boidPrefab, pos, Random.rotation, boidContainer);
        Vector3 vel = Random.onUnitSphere * ((minSpeed + maxSpeed) * 0.5f);

        boids.Add(new Boid { t = go.transform, position = pos, velocity = vel });
    }

    void Update()
    {
        float dt = Time.deltaTime;

        int n = boids.Count;

        for (int i = 0; i < n; i++)
        {
            Boid b = boids[i];

            Vector3 separationSum = Vector3.zero;
            Vector3 alignmentSum = Vector3.zero;
            Vector3 cohesionSum = Vector3.zero;
            int flockmates = 0;
            int avoidCount = 0;

            for (int j = 0; j < n; j++)
            {
                if (i == j) continue;
                Boid o = boids[j];
                Vector3 offset = o.position - b.position;
                float sqrDist = offset.sqrMagnitude;

                if (sqrDist < perceptionRadius * perceptionRadius)
                {
                    alignmentSum += o.velocity;
                    cohesionSum += o.position;
                    flockmates++;

                    if (sqrDist < avoidanceRadius * avoidanceRadius && sqrDist > 0.0001f)
                    {
                        separationSum -= offset / sqrDist;
                        avoidCount++;
                    }
                }
            }

            Vector3 acceleration = Vector3.zero;

            if (separation.enabled && avoidCount > 0)
                acceleration += SteerTowards(separationSum, b.velocity) * separation.weight;

            if (flockmates > 0)
            {
                if (alignment.enabled)
                    acceleration += SteerTowards(alignmentSum / flockmates, b.velocity) * alignment.weight;

                if (cohesion.enabled)
                {
                    Vector3 center = cohesionSum / flockmates;
                    acceleration += SteerTowards(center - b.position, b.velocity) * cohesion.weight;
                }
            }

            if (boundsRule.enabled)
                acceleration += BoundsForce(b) * boundsRule.weight;

            b.velocity += acceleration * dt;

            float speed = b.velocity.magnitude;
            if (speed > 0.0001f)
            {
                Vector3 dir = b.velocity / speed;
                speed = Mathf.Clamp(speed, minSpeed, maxSpeed);
                b.velocity = dir * speed;
                b.position += b.velocity * dt;
                b.t.SetPositionAndRotation(b.position, Quaternion.LookRotation(dir));
            }
        }
    }

    Vector3 SteerTowards(Vector3 vector, Vector3 velocity)
    {
        Vector3 v = vector.normalized * maxSpeed - velocity;
        return Vector3.ClampMagnitude(v, maxSteerForce);
    }

    Vector3 BoundsForce(Boid b)
    {
        Vector3 half = boundsSize * 0.5f;
        Vector3 force = Vector3.zero;
        if (b.position.x > half.x) force.x = -1;
        else if (b.position.x < -half.x) force.x = 1;
        if (b.position.y > half.y) force.y = -1;
        else if (b.position.y < -half.y) force.y = 1;
        if (b.position.z > half.z) force.z = -1;
        else if (b.position.z < -half.z) force.z = 1;
        return force;
    }

    #region JS calls
    
    public void SetRule(string ruleName, bool enabled, float weight)
    {
        Rule r = GetRule(ruleName);
        if (r == null) return;
        r.enabled = enabled;
        r.weight = weight;
    }

    public void SetRuleEnabled(string ruleName, bool enabled)
    {
        Rule r = GetRule(ruleName);
        if (r != null) r.enabled = enabled;
    }

    public void SetRuleWeight(string ruleName, float weight)
    {
        Rule r = GetRule(ruleName);
        if (r != null) r.weight = weight;
    }

    Rule GetRule(string name)
    {
        switch (name.ToLowerInvariant())
        {
            case "separation": return separation;
            case "alignment": return alignment;
            case "cohesion": return cohesion;
            case "bounds": return boundsRule;
            default: return null;
        }
    }

    public void SetParam(string param, float value)
    {
        switch (param.ToLowerInvariant())
        {
            case "minspeed": minSpeed = value; break;
            case "maxspeed": maxSpeed = value; break;
            case "maxsteerforce": maxSteerForce = value; break;
            case "perceptionradius": perceptionRadius = value; break;
            case "avoidanceradius": avoidanceRadius = value; break;
        }
    }

    [System.Serializable]
    class RuleUpdate
    {
        public string rule;
        public bool enabled;
        public float weight;
    }

    public void SetRuleJson(string json)
    {
        var u = JsonUtility.FromJson<RuleUpdate>(json);
        SetRule(u.rule, u.enabled, u.weight);
    }
    
    #endregion
}
