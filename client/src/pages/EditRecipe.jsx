import {Alert, Button, Col, Container, Form, InputGroup, Row, Spinner} from "react-bootstrap";
import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {FaHeart, FaRegHeart, FaSave, FaTimes, FaTrashAlt} from "react-icons/fa";
import customFetch from "../utils/customFetch.js";
import {useRecipeContext} from "../../hooks/useRecipeContext.js";

const EditRecipe = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const {dispatch} = useRecipeContext();

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [calories, setCalories] = useState(0)
    const [isFav, setIsFav] = useState(false)
    const [updatedAt, setUpdatedAt] = useState(null)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(true)

    // Load existing recipe and pre-fill the form
    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const {data} = await customFetch.get(`recipe/${id}`);
                setName(data.name || '')
                setDescription(data.description || '')
                setCalories(data.calories ?? 0)
                setIsFav(!!data.isFav)
                setUpdatedAt(data.updatedAt || null)
            } catch (error) {
                setError(error?.response?.data?.msg || 'Failed to load recipe')
            } finally {
                setLoading(false)
            }
        };
        fetchRecipe();
    }, [id]);

    const submitHandler = async (e) => {
        e.preventDefault()
        try {
            const {data} = await customFetch.patch(`recipe/${id}`, {
                recipe: {name, description, calories, isFav}
            })
            dispatch({type: 'UPDATE_RECIPE', payload: data})
            navigate('/')
        } catch (error) {
            setError(error?.response?.data?.msg)
        }
    }

    const handleDelete = async () => {
        if (!window.confirm('Delete this recipe?')) return
        try {
            await customFetch.delete(`recipe/${id}`);
            dispatch({type: 'DELETE_RECIPE', payload: id});
            navigate('/')
        } catch (error) {
            setError(error?.response?.data?.msg || 'Failed to delete recipe')
        }
    }

    const toggleFav = async () => {
        const nextIsFav = !isFav
        try {
            const {data} = await customFetch.patch(`recipe/${id}`, {
                recipe: {isFav: nextIsFav}
            })
            setIsFav(nextIsFav)
            dispatch({type: 'UPDATE_RECIPE', payload: data})
        } catch (error) {
            setError(error?.response?.data?.msg || 'Failed to update favourite')
        }
    }

    if (loading) return (
        <Container className="d-flex flex-column align-items-center justify-content-center mt-5 pt-5">
            <Spinner animation="border" variant="primary"/>
            <p className="text-muted mt-3">Loading recipe...</p>
        </Container>
    )

    return (
        <div style={{background: 'linear-gradient(180deg, #eef2ff 0%, #f8f9fa 45%)', minHeight: '100vh'}}>
            <Container className="py-4">
                {/* Full-width gradient header */}
                <div className="p-4 p-md-5 text-white rounded-4 mb-4"
                     style={{background: 'linear-gradient(135deg, #0d6efd 0%, #6f42c1 100%)'}}>
                    <small className="text-uppercase fw-semibold opacity-75 letter-spacing">
                        Edit Recipe
                    </small>
                    <h2 className="fw-bold mb-1 mt-1">{name || 'Untitled recipe'}</h2>
                    {updatedAt &&
                        <p className="mb-0 small opacity-75">
                            Last updated {new Date(updatedAt).toLocaleDateString()}
                        </p>}
                </div>

                <Form onSubmit={submitHandler}>
                    <Row className="g-4">
                        <Col xs={12} lg={6}>
                            <Form.Floating className="mb-3">
                                <Form.Control type="text" id="edit-name" placeholder="Name"
                                              value={name}
                                              onChange={(e) => setName(e.target.value)}/>
                                <label htmlFor="edit-name">Recipe name</label>
                            </Form.Floating>

                            <Form.Group className="mb-3" controlId="edit-calories">
                                <Form.Label>Calories</Form.Label>
                                <InputGroup>
                                    <Form.Control type="number" placeholder="Enter calories"
                                                  value={calories}
                                                  onChange={(e) => setCalories(e.target.value)}/>
                                    <InputGroup.Text>kcal</InputGroup.Text>
                                </InputGroup>
                            </Form.Group>

                            {/* Favourite toggle */}
                            <div className={`d-flex align-items-center justify-content-between rounded-3 border p-3 mb-4 ${isFav ? 'border-danger' : ''}`}
                                 style={{background: isFav ? '#fff5f5' : '#f8f9fa'}}>
                                <span className="d-flex align-items-center gap-2 fw-semibold">
                                    {isFav
                                        ? <FaHeart className="text-danger" style={{fontSize: '1.25rem'}}/>
                                        : <FaRegHeart className="text-muted" style={{fontSize: '1.25rem'}}/>}
                                    {isFav ? 'Favourite' : 'Add to favourites'}
                                </span>
                                <Form.Check type="switch" id="edit-fav-switch"
                                            checked={isFav} onChange={toggleFav}/>
                            </div>

                            {error && <Alert variant="danger" className="py-2">{error}</Alert>}

                            <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center">
                                <div className="d-flex gap-2">
                                    <Button variant="primary" type="submit"
                                            className="px-4 shadow-sm d-flex align-items-center gap-2"
                                            style={{background: 'linear-gradient(135deg, #0d6efd, #6f42c1)', border: 0}}>
                                        <FaSave/> Save Changes
                                    </Button>
                                    <Button variant="light" type="button"
                                            onClick={() => navigate('/')}
                                            className="d-flex align-items-center gap-2">
                                        <FaTimes/> Cancel
                                    </Button>
                                </div>
                                <Button variant="outline-danger" type="button" onClick={handleDelete}
                                        className="d-flex align-items-center gap-2">
                                    <FaTrashAlt/> Delete
                                </Button>
                            </div>
                        </Col>

                        <Col xs={12} lg={6}>
                            <Form.Floating className="h-100">
                                <Form.Control as="textarea" id="edit-description" placeholder="Description"
                                              style={{height: '100%', minHeight: '420px'}}
                                              value={description}
                                              onChange={(e) => setDescription(e.target.value)}/>
                                <label htmlFor="edit-description">Description</label>
                            </Form.Floating>
                        </Col>
                    </Row>
                </Form>
            </Container>
        </div>
    );
};

export default EditRecipe;

