# W05D — Property and Project Draft Workflows

## 1. Property Draft Lifecycle

```
[Start Form] -> User Enters Data -> [Click "Save as Draft"]
                                         |
                                         v
                         `is_draft: true` sent to API
                         (POST /api/post-property or update-post-property)
                                         |
                                         v
                       Backend saves record:
                       `status: 0`, `request_status: 'draft'`
                       (No quota consumed, relaxed validation)
                                         |
                                         v
                     User views draft in User/Agent Listings
                                         |
                                         v
                                [Click "Edit"]
                                         |
                                         v
                     `getFirstIncompletePropertyStep` runs
                     Form opens directly at first missing step
                                         |
                                         v
                  User completes required fields up to SEO Tab
                                         |
                                         v
                           [Click "Activate Property"]
                                         |
                                         v
                        `is_draft: false` sent to API
                        (POST /api/update-post-property)
                                         |
                                         v
                      Backend validates complete record
                      Checks & consumes package quota
                      Sets `request_status = 'approved' | 'pending'`
                      Sets `status = 1` -> [Published!]
```

---

## 2. Project Draft Lifecycle

```
[Start Form] -> User Enters Data -> [Click "Save as Draft"]
     |                                   |
     | (Quota Exceeded on submit)        v
     +---> [Save Draft & View Plans] ---> `is_draft: true` sent
                                         |
                                         v
                       Backend saves record:
                       `status: 0`, `request_status: 'draft'`
                                         |
                                         v
                     User views draft in User/Agent Listings
                                         |
                                         v
                                [Click "Edit"]
                                         |
                                         v
                     `getFirstIncompleteProjectStep` runs
                     Form opens directly at first missing step
                                         |
                                         v
                  User completes required fields up to SEO Tab
                                         |
                                         v
                            [Click "Activate Project"]
                                         |
                                         v
                        `is_draft: false` sent to API
                        (POST /api/post-project with `id`)
                                         |
                                         v
                      Backend checks package quota
                      Sets `request_status = 'approved' | 'pending'`
                      Sets `status = 1` -> [Published!]
```

---

## 3. UI State Transitions & Safety Measures

1. **Duplicate Submission Prevention**:
   - `activeAction` state (`'draft' | 'submit' | null`) disables all action buttons while either save-as-draft or publication submission is in flight.
   - Prevents race conditions or double requests.

2. **Form Data Preservation**:
   - If network or validation errors occur during save-as-draft, form state in React component state is completely retained.
   - User does not lose typed data, coordinates, or media previews.

3. **Incomplete Step Determination**:
   - `getFirstIncompletePropertyStep`:
     - Checks category -> property details (including country-specific translation) -> images/video -> category parameters -> outdoor facilities -> location coordinates -> SEO tab.
   - `getFirstIncompleteProjectStep`:
     - Checks project details (including country-specific translation) -> images -> location coordinates -> floor details -> SEO tab.
   - When all prior tabs are valid and record is a draft, it jumps directly to `seoSettings` to enable instant review and activation.

4. **Action Bar Semantics**:
   - Draft creation: button shows Save as Draft (`FiSave` icon).
   - Draft graduation: on final step (`seoSettings`), the primary action button changes text to:
     - Property: `t("activateProperty")` ("Activate Property")
     - Project: `t("activateProject")` ("Activate Project")
   - In active listing editing: the primary action button shows `t("updateProperty")` or `t("updateProject")`.
