<p align="center"><img src="banner.svg" alt="Arckit Arihant: AI, machine learning and backend engineering" width="100%"></p>

<p align="center"><a href="https://arckit11.github.io/Portfolio/"><img src="portfolio-button.svg" alt="Explore my interactive portfolio" width="340"></a></p>

I work on both sides: **AI and machine learning**, and **backend engineering**. I build models and systems, then try to break them to see whether their promises still hold.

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

## 🤖 AI and machine learning

| Project | What it does | Built with |
|---|---|---|
| [**Emotion classifier**](https://github.com/arckit11/Emotion-Classification-Fine-Tuning-Robustness-Evaluation) | LoRA fine-tuned DistilBERT with 80.4% test accuracy, tested on seven kinds of noisy text | PyTorch, Hugging Face |
| [**LLM Observatory**](https://github.com/arckit11/LLM-Observability) | Tracing, cost and latency tracking for LLM calls | Python, FastAPI, Next.js |
| [**Brain tumor detection**](https://github.com/arckit11/Brain-Tumor-Detection) | Four-class MRI classifier for learning, not for diagnosis | PyTorch, ResNet-50, Flask |
| [**NeuroSense**](https://github.com/arckit11/NeuroSense-Autism-Screening) | Autism screening aid with explained results, not a diagnosis | scikit-learn, SHAP, Streamlit |

## ⚙️ Backend

| Project | What it does | Built with |
|---|---|---|
| [**Surge Seat**](https://github.com/arckit11/Ticket-Sale) | Flash-sale ticket booking that kept its four money and seat invariants under 10 injected faults on a single laptop | Java, Spring Boot, PostgreSQL, Redis, Kafka |
| [**Orchestrix**](https://github.com/arckit11/Orchestrix) | Distributed job engine where other workers take over when one crashes | Java, Spring Boot, Kafka, PostgreSQL, Redis |
| [**Income prediction API**](https://github.com/arckit11/income-prediction-api) | XGBoost model served as a validated REST API | Python, FastAPI, Docker |

## 🧰 Toolbox

**AI and ML:** PyTorch · scikit-learn · Hugging Face · LoRA · XGBoost · SHAP<br>
**Backend:** Spring Boot · FastAPI · Flask · Kafka · PostgreSQL · Redis<br>
**Languages:** Java · Python · TypeScript · SQL<br>
**Frontend:** React · Next.js<br>
**Tooling:** Docker · Prometheus · Grafana
