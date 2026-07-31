<?php
/**
 * Input validation helper
 */

class Validator
{
    private array $errors = [];

    /**
     * Ensure required fields exist and are not empty
     */
    public function required(array $data, array $fields): self
    {
        foreach ($fields as $field) {
            if (!isset($data[$field]) || (is_string($data[$field]) && trim($data[$field]) === '')) {
                $this->errors[] = ucfirst(str_replace('_', ' ', $field)) . ' is required';
            }
        }
        return $this;
    }

    public function email(array $data, string $field): self
    {
        if (isset($data[$field]) && !filter_var($data[$field], FILTER_VALIDATE_EMAIL)) {
            $this->errors[] = 'Invalid email address';
        }
        return $this;
    }

    public function minLength(array $data, string $field, int $min): self
    {
        if (isset($data[$field]) && strlen((string)$data[$field]) < $min) {
            $this->errors[] = ucfirst(str_replace('_', ' ', $field)) . " must be at least {$min} characters";
        }
        return $this;
    }

    public function maxLength(array $data, string $field, int $max): self
    {
        if (isset($data[$field]) && strlen((string)$data[$field]) > $max) {
            $this->errors[] = ucfirst(str_replace('_', ' ', $field)) . " must not exceed {$max} characters";
        }
        return $this;
    }

    public function inList(array $data, string $field, array $allowed): self
    {
        if (isset($data[$field]) && !in_array($data[$field], $allowed, true)) {
            $this->errors[] = ucfirst(str_replace('_', ' ', $field)) . ' has an invalid value';
        }
        return $this;
    }

    public function phone(array $data, string $field): self
    {
        if (isset($data[$field]) && !preg_match('/^[0-9+\-\s()]{7,20}$/', $data[$field])) {
            $this->errors[] = 'Invalid phone number';
        }
        return $this;
    }

    public function date(array $data, string $field): self
    {
        if (isset($data[$field])) {
            $d = DateTime::createFromFormat('Y-m-d', $data[$field]);
            if (!$d || $d->format('Y-m-d') !== $data[$field]) {
                $this->errors[] = 'Invalid date format, expected YYYY-MM-DD';
            }
        }
        return $this;
    }

    public function fails(): bool
    {
        return count($this->errors) > 0;
    }

    public function getErrors(): array
    {
        return $this->errors;
    }

    public function firstError(): string
    {
        return $this->errors[0] ?? '';
    }

    /**
     * Static helper: sanitize a plain string (trim + strip tags)
     */
    public static function clean($value)
    {
        if (is_string($value)) {
            return trim(strip_tags($value));
        }
        return $value;
    }
}
