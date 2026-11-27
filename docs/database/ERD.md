# Database Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ documents : owns
    users ||--o{ conversations : owns
    users ||--o{ refresh_tokens : owns
    documents ||--o{ document_chunks : contains
    conversations ||--o{ messages : contains

    users {
        uuid id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        enum role
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    documents {
        uuid id PK
        uuid user_id FK
        string filename
        string original_name
        string mime_type
        int size
        enum status
        string error_message
        int page_count
        int word_count
        datetime created_at
    }

    document_chunks {
        uuid id PK
        uuid document_id FK
        string user_id
        text content
        int chunk_index
        int page_number
        vector embedding
        datetime created_at
    }

    conversations {
        uuid id PK
        uuid user_id FK
        string title
        datetime created_at
        datetime updated_at
    }

    messages {
        uuid id PK
        uuid conversation_id FK
        enum role
        text content
        jsonb sources
        datetime created_at
    }

    refresh_tokens {
        uuid id PK
        uuid user_id FK
        string token UK
        datetime expires_at
        datetime created_at
    }
```
