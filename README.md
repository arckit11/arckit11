<p align="center"><img src="banner.svg" alt="Arckit Arihant: backend, distributed systems and machine learning" width="100%"></p>

I build backend systems and then try to break them, to see whether their promises still hold. I also work on machine learning projects.

## ⭐ Featured project: [StayGone](https://github.com/arckit11/StayGone)

**Does deleted user data come back?** StayGone deletes users from an app while things go wrong (late events, replays, crashes, outages, restored backups), then reads every data store to check what is still there.

```mermaid
flowchart LR
    A[Delete users] --> B[Inject a failure]
    B --> C[Read every store]
    C --> D[Report what survived]
```

- **10 failure scenarios** against **9 stores**, including PostgreSQL, Kafka, Redis, MongoDB, Elasticsearch, S3 and vector databases
- **3 deletion designs** compared: in a first one-seed smoke run, only the guarded design held in all 10 scenarios
- Guard libraries for **Java and Python**, a web app, signed reports and a CI plugin

`Java 21` `Python` `Kafka` `PostgreSQL` `Redis` `Docker`

## 🛠️ More projects

| Project | What it does | Built with |
|---|---|---|
| [**Surge Seat**](https://github.com/arckit11/Ticket-Sale) | Flash-sale ticket booking that kept its four money and seat invariants under 10 injected faults on a single laptop | Java, Spring Boot, React, PostgreSQL, Redis, Kafka |
| [**Orchestrix**](https://github.com/arckit11/Orchestrix) | Distributed job and workflow engine where other workers take over when one crashes | Java, Spring Boot, Kafka, PostgreSQL, Redis |
| [**LLM Observatory**](https://github.com/arckit11/LLM-Observability) | Tracing, cost and latency tracking for LLM calls | Python, FastAPI, Next.js, Redis, PostgreSQL |
| [**Emotion classifier**](https://github.com/arckit11/Emotion-Classification-Fine-Tuning-Robustness-Evaluation) | LoRA fine-tuned DistilBERT, tested against noisy text | Python, PyTorch, Hugging Face |

## 🧰 Toolbox

**Languages:** Java · Python · TypeScript · SQL<br>
**Backend:** Spring Boot · FastAPI · Kafka · PostgreSQL · Redis<br>
**Frontend:** React · Next.js<br>
**ML:** PyTorch · scikit-learn · Hugging Face<br>
**Tooling:** Docker · Prometheus · Grafana
